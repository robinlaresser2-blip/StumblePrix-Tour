"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const Extensions_1 = require("../../Modules/Extensions");
const Tournament_1 = require("../../Models/Tournament");
const LPUser_1 = require("../../Models/LPUser");
const BackboneUser_1 = require("../../Models/BackboneUser");
const Database_1 = require("../../Handlers/Database");
const Constants_1 = require("../../Modules/Constants");
const Config_1 = require("../../Backbone/Config");
const App = (0, express_1.Router)();
const TournamentSignupSchema = joi_1.default.object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
    access_token: joi_1.default.string().required(),
}).unknown(true);
const SignupBodySchema = joi_1.default.object({
    tournamentId: joi_1.default.number().required(),
    accessToken: joi_1.default.string().required(),
}).unknown(true);
App.post("/tournamentSignup", async (req, res) => {
    const TournamentId = req.body.tournamentId.toString();
    const AccessToken = req.body.accessToken.toString();
    const LoginProviderUser = await LPUser_1.LPUser.findOne({ AccessToken }).lean();
    if (!LoginProviderUser)
        return res.status(401).json({ message: "Unauthorized" });
    const [CheckTournament, DatabaseUser] = await Promise.all([
        Tournament_1.Tournament.findOne({ TournamentId }).lean(),
        BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId })
    ]);
    if (!CheckTournament)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.InvalidTournamentIdOrData,
            inviteId: null,
            inviteStatus: Config_1.TournamentUserStatus.Invited,
            tournamentId: TournamentId,
        });
    if (!DatabaseUser)
        return res.status(401).json({ message: "Unauthorized" });
    const ExistingTournamentInfo = DatabaseUser.Tournaments.get(TournamentId);
    if (ExistingTournamentInfo?.SignedUp)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.Ok,
            inviteId: ExistingTournamentInfo.InviteId,
            inviteStatus: Config_1.TournamentUserStatus.Confirmed,
            tournamentId: TournamentId,
        });
    const Now = new Date();
    if (Now < CheckTournament.SignupStart || Now > CheckTournament.StartTime)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.NotOpenedForSignUp,
            inviteId: null,
            inviteStatus: Config_1.TournamentUserStatus.Invited,
            tournamentId: TournamentId,
        });
    if (CheckTournament.CurrentInvites >= CheckTournament.MaxInvites)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.TournamentIsFull,
            inviteId: null,
            inviteStatus: Config_1.TournamentUserStatus.Invited,
            tournamentId: TournamentId,
        });
    let gemsCheckPromise;
    if (CheckTournament.EntryFee > 0) {
        gemsCheckPromise = (0, Database_1.CheckGems)(LoginProviderUser.UserId, CheckTournament.EntryFee);
    }
    const hasSufficientGems = gemsCheckPromise ? await gemsCheckPromise : true;
    if (!hasSufficientGems)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.NotEnoughtForEntry,
            inviteId: null,
            inviteStatus: Config_1.TournamentUserStatus.Invited,
            tournamentId: TournamentId,
        });
    const DatabaseTournament = await Tournament_1.Tournament.findOneAndUpdate({ TournamentId, CurrentInvites: { $lt: CheckTournament.MaxInvites } }, { $inc: { CurrentInvites: 1 } }, { new: true });
    if (!DatabaseTournament)
        return res.status(200).json({
            status: Config_1.TournamentSignUpStatus.TournamentIsFull,
            inviteId: null,
            inviteStatus: Config_1.TournamentUserStatus.Invited,
            tournamentId: TournamentId,
        });
    const InviteId = (0, Extensions_1.GenerateInviteId)();
    DatabaseUser.Tournaments.set(TournamentId, {
        SignedUp: true,
        InviteId: InviteId.toString(),
        Status: Config_1.TournamentUserStatus.Confirmed,
        AcceptedAt: Now,
        PartyMembers: [{
                UserId: DatabaseUser.UserId,
                Username: DatabaseUser.Username,
                Status: 1,
                IsPartyLeader: true,
                IsKicked: false,
            }],
        PartyCode: "",
        UserMatch: null,
        UserMatches: [],
        UserPosition: [{
                groupid: 0,
                matchloses: 0,
                phaseid: DatabaseTournament.CurrentPhaseId,
                rankposition: 0,
                sameposition: 0,
                totalpoints: 0,
                totalrounds: 0,
            }],
        FinalPlace: 0,
    });
    const UpdatePromises = [];
    if (DatabaseTournament.EntryFee > 0) {
        const removeGemsPromise = (0, Database_1.RemoveGems)(DatabaseTournament.EntryFee, LoginProviderUser.UserId);
        const userSavePromise = DatabaseUser.save();
        const [gemsRemoved] = await Promise.all([removeGemsPromise, userSavePromise]);
        if (!gemsRemoved) {
            UpdatePromises.push(Tournament_1.Tournament.updateOne({ TournamentId }, { $inc: { CurrentInvites: -1 } }));
            UpdatePromises.push(BackboneUser_1.BackboneUser.updateOne({ UserId: DatabaseUser.UserId }, { $unset: { [`Tournaments.${TournamentId}`]: "" } }));
            await Promise.all(UpdatePromises);
            return res.status(200).json({
                status: Config_1.TournamentSignUpStatus.NotEnoughtForEntry,
                inviteId: null,
                inviteStatus: Config_1.TournamentUserStatus.Invited,
                tournamentId: TournamentId,
            });
        }
    }
    else {
        UpdatePromises.push(DatabaseUser.save());
        await Promise.all(UpdatePromises);
    }
    return res.status(200).json({
        status: Config_1.TournamentSignUpStatus.Ok,
        inviteId: InviteId.toString(),
        inviteStatus: Config_1.TournamentUserStatus.Confirmed,
        tournamentId: TournamentId,
    });
});
exports.default = { App, DefaultAPI: "/api/v1" };
