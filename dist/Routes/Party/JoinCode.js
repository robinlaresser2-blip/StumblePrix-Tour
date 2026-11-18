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
const JoinCodeSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
})
    .unknown(true);
const JoinBodySchema = joi_1.default
    .object({
    tournamentId: joi_1.default.number().required(),
    partyCode: joi_1.default.string().required(),
    accessToken: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/tournamentPartyJoinByCode", async (req, res) => {
    try {
        const TournamentId = req.body.tournamentId.toString();
        const PartyCode = req.body.partyCode.toUpperCase();
        const [DatabaseTournament, LoginProviderUser] = await Promise.all([
            Tournament_1.Tournament.findOne({ TournamentId }),
            LPUser_1.LPUser.findOne({ AccessToken: req.body.accessToken }),
        ]);
        if (!DatabaseTournament || !LoginProviderUser) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                tournamentId: TournamentId,
            });
        }
        const [DatabaseUser, PartyLeader] = await Promise.all([
            BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId }),
            BackboneUser_1.BackboneUser.findOne({
                UserId: { $ne: LoginProviderUser.UserId },
                [`Tournaments.${TournamentId}.PartyCode`]: PartyCode,
                [`Tournaments.${TournamentId}.SignedUp`]: true,
            }),
        ]);
        if (!DatabaseUser?.Tournaments) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                tournamentId: TournamentId,
            });
        }
        const UserTournamentData = DatabaseUser.Tournaments.get(TournamentId);
        if (!UserTournamentData?.SignedUp) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.UserIsNotSignedUp,
                tournamentId: TournamentId,
            });
        }
        if (UserTournamentData.PartyCode) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.NotAttempted,
                tournamentId: TournamentId,
            });
        }
        const PartyLeaderTournamentData = PartyLeader?.Tournaments.get(TournamentId);
        if (!PartyLeaderTournamentData) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.InviteNotExits,
                tournamentId: TournamentId,
            });
        }
        const HasPartyLeader = PartyLeaderTournamentData.PartyMembers.some((member) => member.IsPartyLeader);
        if (!HasPartyLeader) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.PartyNoLongerExits,
                tournamentId: TournamentId,
            });
        }
        const IsAlreadyInParty = PartyLeaderTournamentData.PartyMembers.some((member) => member.UserId.toString() === DatabaseUser.UserId.toString());
        if (IsAlreadyInParty) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.Unknown,
                tournamentId: TournamentId,
            });
        }
        if (PartyLeaderTournamentData.PartyMembers.length >=
            DatabaseTournament.PartySize) {
            return res.status(200).json({
                status: Config_1.TournamentAcceptPartyStatus.PartyIsFull,
                tournamentId: TournamentId,
            });
        }
        const NewMember = {
            UserId: DatabaseUser.UserId,
            Username: DatabaseUser.Username,
            Status: Config_1.TournamentUserStatus.Confirmed,
            IsPartyLeader: false,
            IsKicked: false,
        };
        PartyLeaderTournamentData.PartyMembers.push(NewMember);
        UserTournamentData.PartyCode = PartyCode;
        UserTournamentData.PartyMembers = PartyLeaderTournamentData.PartyMembers;
        const UpdatedPartyMembers = PartyLeaderTournamentData.PartyMembers;
        const AllPartyMemberIds = UpdatedPartyMembers.map((m) => m.UserId);
        const OtherMembersUpdate = BackboneUser_1.BackboneUser.updateMany({
            UserId: {
                $in: AllPartyMemberIds,
                $nin: [PartyLeader.UserId, DatabaseUser.UserId],
            },
            [`Tournaments.${TournamentId}`]: { $exists: true },
        }, {
            $set: {
                [`Tournaments.${TournamentId}.PartyMembers`]: UpdatedPartyMembers,
            },
        });
        await Promise.all([
            PartyLeader.save(),
            DatabaseUser.save(),
            OtherMembersUpdate,
        ]);
        res.status(200).json({
            status: Config_1.TournamentAcceptPartyStatus.Ok,
            tournamentId: TournamentId,
        });
    }
    catch (Error) {
        res.status(200).json({
            status: Config_1.TournamentAcceptPartyStatus.Unknown,
            tournamentId: req.body.tournamentId?.toString() || "",
        });
    }
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
