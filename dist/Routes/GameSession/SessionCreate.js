"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Service_1 = require("../../Modules/Service");
const fast_xml_parser_1 = require("fast-xml-parser");
const Matches_1 = require("../../Models/Matches");
const LPUser_1 = require("../../Models/LPUser");
const Config_1 = require("../../Backbone/Config");
const Logger_1 = require("../../Modules/Logger");
const App = (0, express_1.Router)();
App.use((0, Service_1.ForService)(Service_1.ServiceType.Public));
App.post("/gameSessionCreate", async (req, res) => {
    try {
        const { gameSessionData } = req.body;
        const AccessToken = req.body?.accessToken;
        if (!AccessToken || !gameSessionData) {
            (0, Logger_1.dbg)("gameSessionCreate: missing accessToken or gameSessionData");
            return res.status(400).json({});
        }
        let DecodedXML;
        try {
            DecodedXML = Buffer.from(gameSessionData, "base64").toString("utf-8");
            if (!DecodedXML.trim().startsWith("<")) {
                DecodedXML = decodeURIComponent(gameSessionData);
            }
        }
        catch {
            return res.status(400).json({});
        }
        const Parser = new fast_xml_parser_1.XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "",
            parseAttributeValue: true,
        });
        const ParsedXML = Parser.parse(DecodedXML);
        if (!ParsedXML?.data?.["game-session"]) {
            (0, Logger_1.dbg)("gameSessionCreate: invalid xml payload");
            return res.status(400).json({});
        }
        const SessionData = ParsedXML.data["game-session"];
        const MatchId = SessionData["tournament-match-id"];
        const DatabaseMatch = await Matches_1.Match.findOne({ id: MatchId });
        if (!DatabaseMatch) {
            (0, Logger_1.dbg)(`gameSessionCreate: match not found id=${MatchId}`);
            return res.status(404).json({});
        }
        const LoginProviderUser = await LPUser_1.LPUser.findOne({ AccessToken: AccessToken }).lean();
        if (!LoginProviderUser) {
            (0, Logger_1.dbg)("gameSessionCreate: invalid accessToken");
            return res.status(200).json({});
        }
        const MatchUser = DatabaseMatch.users.find((u) => u["@user-id"] === LoginProviderUser.UserId);
        if (!MatchUser) {
            (0, Logger_1.dbg)(`gameSessionCreate: user not in match id=${MatchId}`);
            return res.status(200).json({});
        }
        if (MatchUser["@checked-in"] !== "1") {
            (0, Logger_1.dbg)(`gameSessionCreate: user not checked-in id=${MatchId}`);
            return res.status(200).json({});
        }
        if (DatabaseMatch.status !== Config_1.TournamentMatchStatus.GameReady) {
            (0, Logger_1.dbg)(`gameSessionCreate: match not ready id=${MatchId} status=${DatabaseMatch.status}`);
            return res.status(200).json({});
        }
        const CheckedInUsers = DatabaseMatch.users.filter((u) => u["@checked-in"] === "1");
        const teamIds = CheckedInUsers.map(u => u["@team-id"]);
        const uniqueTeamIds = [...new Set(teamIds)];
        const allTeamsHavePlayers = uniqueTeamIds.every(teamId => {
            const teamCount = CheckedInUsers.filter(u => u["@team-id"] === teamId).length;
            return teamCount > 0;
        });
        if (allTeamsHavePlayers && uniqueTeamIds.length >= 2) {
            (0, Logger_1.dbg)(`gameSessionCreate: starting match id=${MatchId} teams=${uniqueTeamIds.length} checkedIn=${CheckedInUsers.length}/${DatabaseMatch.users.length}`);
            DatabaseMatch.status = Config_1.TournamentMatchStatus.GameInProgress;
            await DatabaseMatch.save();
        }
        else {
            (0, Logger_1.dbg)(`gameSessionCreate: not enough checkins id=${MatchId} teams=${uniqueTeamIds.length} checkedIn=${CheckedInUsers.length}/${DatabaseMatch.users.length}`);
        }
        const SessionId = parseInt(MatchId).toString();
        const Response = { id: SessionId };
        return res.status(200).json(Response);
    }
    catch {
        return res.status(500).json({});
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
