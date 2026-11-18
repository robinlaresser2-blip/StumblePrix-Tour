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
exports.Tournament = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const TournamentSchema = new mongoose_1.Schema({
    CurrentInvites: { type: Number, required: true },
    MaxInvites: { type: Number, required: true },
    MinPlayersPerMatch: { type: Number, required: true },
    MaxPlayersPerMatch: { type: Number, required: true },
    TournamentId: { type: String, required: true, unique: true },
    TournamentName: { type: String, required: true },
    TournamentImage: { type: String },
    TournamentColor: { type: String },
    StartTime: { type: Date, required: true },
    SignupStart: { type: Date, required: true },
    EntryFee: { type: Number, required: true },
    PrizepoolId: { type: String, required: false },
    PartySize: { type: Number, required: true },
    Status: { type: Number, required: true },
    TournamentType: { type: Number, required: true },
    Phases: [
        {
            PhaseType: { type: String, required: true },
            Maps: { type: [String], required: true },
            IsPhase: { type: Boolean, required: true },
            GroupCount: { type: Number, required: false },
            MaxLoses: { type: Number, required: false },
            RoundCount: { type: Number, required: true },
            MaxTeams: { type: Number, required: false },
        },
    ],
    Region: { type: String, required: true },
    RoundCount: { type: Number, required: true },
    CurrentPhaseId: { type: Number, required: true },
    CurrentPhaseStarted: { type: Date, default: null },
    NextPhaseStarted: { type: Date, default: null },
    Properties: {
        DisabledEmotes: [{ type: Number, required: false }],
        IsInvitationOnly: { type: Boolean, required: true },
        InvitedIds: [{ type: String, required: false }],
        AdminIds: [{ type: String, required: false }],
        StreamURL: { type: String, required: false },
    },
    Prizes: [
        {
            position: { type: Number, required: true },
            amount: { type: Number, required: true },
        },
    ],
    Winners: [
        {
            nick: { type: String, required: true },
            userId: { type: String, required: true },
        },
    ],
    FinishedAt: { type: Date, default: null },
});
TournamentSchema.index({ Status: 1 });
TournamentSchema.index({ StartTime: 1 });
TournamentSchema.index({ CurrentPhaseId: 1 });
TournamentSchema.index({ NextPhaseStarted: 1 });
TournamentSchema.index({ "Properties.AdminIds": 1 });
TournamentSchema.index({ "Properties.InvitedIds": 1 });
TournamentSchema.index({ CurrentInvites: 1 });
TournamentSchema.index({ StartTime: 1, Status: 1 });
TournamentSchema.index({ TournamentId: 1, CurrentInvites: 1 });
TournamentSchema.index({ SignupStart: 1 });
TournamentSchema.index({ EntryFee: 1 });
TournamentSchema.index({ PartySize: 1 });
TournamentSchema.index({ Region: 1 });
TournamentSchema.index({ TournamentType: 1 });
TournamentSchema.index({ RoundCount: 1 });
TournamentSchema.index({ "Winners.userId": 1 });
TournamentSchema.index({ "Prizes.position": 1 });
TournamentSchema.index({ CurrentPhaseStarted: 1 });
TournamentSchema.index({ MaxInvites: 1 });
TournamentSchema.index({ MinPlayersPerMatch: 1 });
TournamentSchema.index({ MaxPlayersPerMatch: 1 });
TournamentSchema.index({ Status: 1, CurrentPhaseId: 1 });
TournamentSchema.index({ TournamentId: 1, CurrentPhaseId: 1 });
TournamentSchema.index({ StartTime: 1, SignupStart: 1 });
TournamentSchema.index({ Region: 1, Status: 1 });
TournamentSchema.index({ Status: 1, FinishedAt: 1 });
exports.Tournament = mongoose_1.default.model("Tournament", TournamentSchema, "Tournaments");
