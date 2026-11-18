"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const LPUser_1 = require("../../Models/LPUser");
const BackboneUser_1 = require("../../Models/BackboneUser");
const Tournament_1 = require("../../Models/Tournament");
const Constants_1 = require("../../Modules/Constants");
const App = (0, express_1.Router)();
const CreateCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const CreateBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    recreate: joi_1.default.number().required().valid(0, 1),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
const GeneratePartyCode = () => {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
};
const TournamentCreatePartyCodeStatus = {
    Unknown: -1,
    NotAttempted: 0,
    Ok: 1,
    InvalidTournamentId: 2,
};
App.post("/tournamentPartyCreateCode", async (req, res) => {
    try {
        const TournamentId = req.body.tournamentId.toString();
        const LoginProviderUser = await LPUser_1.LPUser.findOne({
            AccessToken: req.body.accessToken,
        });
        if (!LoginProviderUser) {
            return res.status(200).json({
                status: TournamentCreatePartyCodeStatus.InvalidTournamentId,
                partyCode: "",
                tournamentId: TournamentId,
            });
        }
        const [DatabaseTournament, DatabaseUser] = await Promise.all([
            Tournament_1.Tournament.findOne({ TournamentId }),
            BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId }),
        ]);
        if (!DatabaseTournament || !DatabaseUser?.Tournaments) {
            return res.status(200).json({
                status: TournamentCreatePartyCodeStatus.InvalidTournamentId,
                partyCode: "",
                tournamentId: TournamentId,
            });
        }
        let TournamentData = DatabaseUser.Tournaments.get(TournamentId);
        if (!TournamentData) {
            DatabaseUser.Tournaments.set(TournamentId, {
                SignedUp: false,
                InviteId: "",
                Status: 0,
                AcceptedAt: new Date(),
                PartyCode: "",
                PartyMembers: [],
                UserMatch: null,
                UserMatches: [],
                UserPosition: [
                    {
                        groupid: 0,
                        matchloses: 0,
                        phaseid: DatabaseTournament.CurrentPhaseId,
                        rankposition: 0,
                        sameposition: 0,
                        totalpoints: 0,
                        totalrounds: 0,
                    },
                ],
                FinalPlace: 0,
            });
            TournamentData = DatabaseUser.Tournaments.get(TournamentId);
        }
        if (!TournamentData.PartyCode || req.body.recreate === 1) {
            TournamentData.PartyCode = await GeneratePartyCode();
        }
        if (!TournamentData.PartyMembers.some((member) => member.UserId === DatabaseUser.UserId)) {
            TournamentData.PartyMembers.push({
                UserId: DatabaseUser.UserId,
                Username: DatabaseUser.Username,
                Status: 1,
                IsPartyLeader: true,
                IsKicked: false,
            });
        }
        await DatabaseUser.save();
        res.status(200).json({
            status: TournamentCreatePartyCodeStatus.Ok,
            partyCode: TournamentData.PartyCode,
            tournamentId: TournamentId,
        });
    }
    catch (Error) {
        res.status(200).json({
            status: TournamentCreatePartyCodeStatus.Unknown,
            partyCode: "",
            tournamentId: req.body.tournamentId?.toString() || "",
        });
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
