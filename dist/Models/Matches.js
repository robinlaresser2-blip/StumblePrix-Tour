"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Match = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const MatchUserSchema = new mongoose_1.Schema({
    "@user-id": { type: String, required: true },
    "@team-id": { type: String, required: true },
    "@checked-in": { type: String, required: true, default: "0" },
    "@user-score": { type: String, required: true, default: "0" },
    "@team-score": { type: String, required: true, default: "0" },
    "@user-points": { type: String, required: true, default: "0" },
    "@team-points": { type: String, required: true, default: "0" },
    "@match-points": { type: String, required: true, default: "0" },
    "@match-winner": { type: String, required: true, default: "0" },
    "@nick": { type: String, required: true },
}, { _id: false });
const MatchSchema = new mongoose_1.Schema({
    id: { type: String, required: true, unique: true },
    secret: { type: String, required: true },
    deadline: { type: Date, required: true },
    matchid: { type: Number, required: true },
    phaseid: { type: Number, required: true },
    groupid: { type: Number, required: true },
    roundid: { type: Number, required: true },
    playedgamecount: { type: Number, required: true, default: 0 },
    status: { type: Number, required: true },
    users: { type: [MatchUserSchema], required: true, default: [] },
    tournamentid: { type: String, required: true },
});
MatchSchema.index({ tournamentid: 1 });
MatchSchema.index({ phaseid: 1 });
MatchSchema.index({ groupid: 1 });
MatchSchema.index({ roundid: 1 });
MatchSchema.index({ status: 1 });
MatchSchema.index({ deadline: 1 });
MatchSchema.index({ "users.@user-id": 1 });
MatchSchema.index({ tournamentid: 1, phaseid: 1, groupid: 1 });
MatchSchema.index({ tournamentid: 1, phaseid: 1, roundid: 1 });
MatchSchema.index({ tournamentid: 1, phaseid: 1, status: 1 });
MatchSchema.index({ "users.@user-id": 1, tournamentid: 1 });
MatchSchema.index({ status: 1, deadline: 1 });
MatchSchema.index({ tournamentid: 1, phaseid: 1, groupid: 1, roundid: 1 });
MatchSchema.index({ matchid: 1 });
MatchSchema.index({ secret: 1 });
MatchSchema.index({ playedgamecount: 1 });
MatchSchema.index({ "users.@team-id": 1 });
MatchSchema.index({ "users.@checked-in": 1 });
MatchSchema.index({ "users.@match-winner": 1 });
exports.Match = mongoose_1.default.model("Matches", MatchSchema, "Matches");
