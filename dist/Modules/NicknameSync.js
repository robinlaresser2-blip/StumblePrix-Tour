"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncNicknameInTournamentData = SyncNicknameInTournamentData;
const Matches_1 = require("../Models/Matches");
const Tournament_1 = require("../Models/Tournament");
async function SyncNicknameInTournamentData(userId, newNickname) {
    await Promise.all([
        Matches_1.Match.updateMany({ "users.@user-id": userId }, { $set: { "users.$[u].@nick": newNickname } }, { arrayFilters: [{ "u.@user-id": userId }] }),
        Tournament_1.Tournament.updateMany({ "Winners.userId": userId }, { $set: { "Winners.$[w].nick": newNickname } }, { arrayFilters: [{ "w.userId": userId }] }),
    ]);
}
