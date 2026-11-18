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
exports.Register = Register;
exports.GenerateInviteId = GenerateInviteId;
exports.GeneratePrizepoolId = GeneratePrizepoolId;
exports.generateMatchSecret = generateMatchSecret;
const crypto = __importStar(require("crypto"));
function Register(req, res, next) {
    res.error = function (Err, ...Vars) {
        if (this.statusCode === 200)
            this.status(Err._statusCode);
        this.json(Err.package(...Vars));
    };
    next();
}
function GenerateInviteId() {
    const time = Date.now();
    const timeComponent = time % 10000000000;
    const randomComponent = Math.floor(Math.random() * 100000);
    return timeComponent * 100000 + randomComponent;
}
function GeneratePrizepoolId() {
    const maxLong = 9223372036854775807n;
    const timestamp = BigInt(Date.now());
    const randomBytes = crypto.randomBytes(6);
    const random = BigInt(`0x${randomBytes.toString("hex")}`);
    const combined = timestamp * 1000000n + (random % 1000000n);
    return combined % maxLong;
}
async function generateMatchSecret() {
    const invisibleChars = [
        "ㅤㅤㅤㅤㅤ",
        "ㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤ",
        "ㅤㅤㅤㅤㅤ ㅤㅤㅤㅤㅤ",
        "ㅤㅤㅤㅤㅤ",
        "ㅤㅤㅤㅤㅤ"
    ];
    const randomValues = new Uint32Array(64);
    crypto.getRandomValues(randomValues);
    const length = 10 + (randomValues[0] % 91);
    let result = "";
    for (let i = 0; i < length; i++) {
        result += invisibleChars[randomValues[i + 1] % invisibleChars.length];
    }
    return result;
}
