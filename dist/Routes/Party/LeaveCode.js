"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Config_1 = require("../../Backbone/Config");
const joi_1 = __importDefault(require("joi"));
const LPUser_1 = require("../../Models/LPUser");
const BackboneUser_1 = require("../../Models/BackboneUser");
const Tournament_1 = require("../../Models/Tournament");
const Constants_1 = require("../../Modules/Constants");
const App = (0, express_1.Router)();
const LeaveCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const LeaveBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    removeUserId: joi_1.default.string().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentPartyRemoveUser", async (req, res) => {
    try {
        const { accessToken, tournamentId, removeUserId } = req.body;
        const tournamentIdStr = tournamentId.toString();
        const [LoginProviderUser, DatabaseTournament] = await Promise.all([
            LPUser_1.LPUser.findOne({ AccessToken: accessToken }),
            Tournament_1.Tournament.findOne({ TournamentId: tournamentId }),
        ]);
        if (!LoginProviderUser || !DatabaseTournament) {
            return res.json({
                status: Config_1.TournamentAcceptPartyStatus.InviteNotExits,
                tournamentId,
            });
        }
        if (new Date() >= new Date(DatabaseTournament.StartTime)) {
            return res.json({
                status: Config_1.TournamentCreatePartyCodeStatus.NotAttempted,
                tournamentId,
            });
        }
        const DatabaseUser = await BackboneUser_1.BackboneUser.findOne({
            UserId: LoginProviderUser.UserId,
        });
        const TournamentInfo = DatabaseUser?.Tournaments.get(tournamentIdStr);
        if (!DatabaseUser || !TournamentInfo?.PartyMembers) {
            return res.json({
                status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                tournamentId,
            });
        }
        const isLeader = TournamentInfo.PartyMembers.find((m) => m.IsPartyLeader)?.UserId ===
            DatabaseUser.UserId;
        const isSelfRemoval = DatabaseUser.UserId === removeUserId;
        if (!isSelfRemoval && !isLeader) {
            return res.json({
                status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
                tournamentId,
            });
        }
        const memberUserIds = TournamentInfo.PartyMembers.map((m) => m.UserId);
        const membersToUpdate = await BackboneUser_1.BackboneUser.find({
            UserId: { $in: memberUserIds },
            [`Tournaments.${tournamentId}`]: { $exists: true },
        });
        const updatePromises = membersToUpdate.map(async (member) => {
            const memberTournamentInfo = member.Tournaments.get(tournamentIdStr);
            if (!memberTournamentInfo)
                return;
            if (member.UserId === removeUserId) {
                memberTournamentInfo.PartyCode = "";
                memberTournamentInfo.PartyMembers = [
                    {
                        UserId: member.UserId,
                        Username: member.Username,
                        Status: 1,
                        IsPartyLeader: true,
                        IsKicked: false,
                    },
                ];
            }
            else {
                memberTournamentInfo.PartyMembers =
                    memberTournamentInfo.PartyMembers.filter((m) => m.UserId !== removeUserId);
                if (isSelfRemoval &&
                    isLeader &&
                    memberTournamentInfo.PartyMembers.length > 0) {
                    memberTournamentInfo.PartyMembers[0].IsPartyLeader = true;
                }
            }
            return member.save();
        });
        await Promise.all(updatePromises.filter((p) => p));
        res.json({
            status: Config_1.TournamentCreatePartyCodeStatus.Ok,
            tournamentId,
        });
    }
    catch {
        res.json({
            status: Config_1.TournamentCreatePartyCodeStatus.Unknown,
            tournamentId: req.body?.tournamentId ?? "",
        });
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
