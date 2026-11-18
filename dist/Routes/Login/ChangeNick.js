"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const LPUser_1 = require("../../Models/LPUser");
const BackboneUser_1 = require("../../Models/BackboneUser");
const Logger_1 = require("../../Modules/Logger");
const Constants_1 = require("../../Modules/Constants");
const Server_1 = require("../../Handlers/Server");
const NicknameSync_1 = require("../../Modules/NicknameSync");
const App = (0, express_1.Router)();
const ChangeNickSchema = joi_1.default
    .object({
    backbone_app_id: joi_1.default.string().required().valid(Constants_1.AppId),
    "x-unity-version": joi_1.default.string().required(),
})
    .unknown(true);
const ChangeNickBodySchema = joi_1.default
    .object({
    accessToken: joi_1.default.string().required(),
    nickName: joi_1.default.string().required(),
})
    .unknown(true);
App.post("/userChangeNick", async (req, res) => {
    const nickNameStr = req.body?.nickName?.toString?.();
    (0, Logger_1.msg)("[ChangeNick] request received " +
        JSON.stringify({
            nickNameLength: nickNameStr ? nickNameStr.length : null,
            hasNickName: !!req.body?.nickName,
            hasAccessToken: !!req.body?.accessToken,
            unityVersion: req.headers?.["x-unity-version"] ?? null,
        }));
    const LoginProviderUser = await LPUser_1.LPUser.findOne({
        AccessToken: req.body.accessToken,
    });
    if (!LoginProviderUser) {
        (0, Logger_1.msg)("[ChangeNick] no LPUser found for provided accessToken");
        return res.status(401).json({});
    }
    const DatabaseUser = await BackboneUser_1.BackboneUser.findOne({ UserId: LoginProviderUser.UserId });
    if (!DatabaseUser) {
        (0, Logger_1.msg)("[ChangeNick] no BackboneUser found for UserId: " + LoginProviderUser.UserId);
        return res.status(401).json({});
    }
    const StarDb = (0, Server_1.GetStarDatabase)();
    const Users = StarDb ? StarDb.collection("Users") : null;
    if (req.body.nickName.toString().length > 32 && req.body.nickName.toString().includes("<size>")) {
        (0, Logger_1.msg)("possible username spoof detected. username: " + req.body.nickName.toString());
        return res.status(401).json({});
    }
    let StarUser = null;
    let lookupKey = {};
    if (Users) {
        const numericUserId = Number(LoginProviderUser.UserId || DatabaseUser.UserId);
        if (Number.isFinite(numericUserId)) {
            lookupKey = { id: numericUserId };
            StarUser = await Users.findOne(lookupKey);
        }
        if (!StarUser && LoginProviderUser.DeviceIdentifier) {
            lookupKey = { deviceId: LoginProviderUser.DeviceIdentifier };
            StarUser = await Users.findOne(lookupKey);
        }
    }
    (0, Logger_1.msg)("[ChangeNick] StarUser lookup " +
        JSON.stringify({
            ...lookupKey,
            found: !!StarUser,
        }));
    if (!StarUser) {
        (0, Logger_1.msg)("[ChangeNick] StarUser not found; skipping username validation");
    }
    (0, Logger_1.msg)("[ChangeNick] username check " +
        JSON.stringify({
            bodyUsername: req.body?.username ?? null,
            starUsername: StarUser?.username ?? null,
        }));
    if (StarUser && req.body?.username && req.body.username !== StarUser.username) {
        (0, Logger_1.msg)("possible username spoof detected. username: " + req.body.nickName.toString());
        return res.status(401).json({});
    }
    if (LoginProviderUser.Nickname != req.body.nickName.toString()) {
        const newNickname = req.body.nickName.toString();
        const userId = DatabaseUser.UserId;
        (0, Logger_1.msg)("[ChangeNick] nickname update start " +
            JSON.stringify({
                userId,
                oldNickname: LoginProviderUser.Nickname,
                newNickname,
                tournaments: DatabaseUser.Tournaments?.size ?? 0,
            }));
        LoginProviderUser.Nickname = newNickname;
        DatabaseUser.Username = newNickname;
        let updatedMembers = 0;
        let updatedUserMatches = 0;
        DatabaseUser.Tournaments.forEach((tournamentData) => {
            tournamentData.PartyMembers.forEach((member) => {
                if (member.UserId === userId) {
                    member.Username = newNickname;
                    updatedMembers += 1;
                }
            });
            if (tournamentData.UserMatch?.users?.length) {
                let changed = false;
                tournamentData.UserMatch.users = tournamentData.UserMatch.users.map((u) => {
                    if (u["@user-id"] === userId && u["@nick"] !== newNickname) {
                        changed = true;
                        return { ...u, "@nick": newNickname };
                    }
                    return u;
                });
                if (changed)
                    updatedUserMatches += 1;
            }
            if (tournamentData.UserMatches?.length) {
                tournamentData.UserMatches.forEach((match) => {
                    if (!match?.users?.length)
                        return;
                    let changed = false;
                    match.users = match.users.map((u) => {
                        if (u["@user-id"] === userId && u["@nick"] !== newNickname) {
                            changed = true;
                            return { ...u, "@nick": newNickname };
                        }
                        return u;
                    });
                    if (changed)
                        updatedUserMatches += 1;
                });
            }
        });
        await LoginProviderUser.save();
        await DatabaseUser.save();
        const updateManyResult = await BackboneUser_1.BackboneUser.updateMany({ [`Tournaments.$[].PartyMembers`]: { $elemMatch: { UserId: userId } } }, { $set: { "Tournaments.$[].PartyMembers.$[member].Username": newNickname } }, { arrayFilters: [{ "member.UserId": userId }] });
        (0, Logger_1.msg)("[ChangeNick] nickname update done " +
            JSON.stringify({
                userId,
                updatedMembers,
                updatedUserMatches,
                updateManyResult: {
                    matchedCount: updateManyResult?.matchedCount ?? null,
                    modifiedCount: updateManyResult?.modifiedCount ?? null,
                },
            }));
        await (0, NicknameSync_1.SyncNicknameInTournamentData)(userId, newNickname);
    }
    else {
        (0, Logger_1.msg)("[ChangeNick] nickname unchanged for userId: " + DatabaseUser.UserId);
    }
    return res.status(200).json({
        nickName: req.body.nickName,
    });
});
exports.default = {
    App,
    DefaultAPI: "/api/v1",
};
