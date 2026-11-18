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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mongoose = exports.App = void 0;
exports.GetStarDatabase = GetStarDatabase;
const dotenv_1 = require("dotenv");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Must use require-style execution order: dotenv BEFORE any module that reads process.env
// ESM imports are hoisted, so we force dotenv to run first via side-effect
const _envCandidates = [
    path_1.default.join(__dirname, ".env"),
    path_1.default.join(__dirname, "..", "Handlers", ".env"),
    path_1.default.join(process.cwd(), "Handlers", ".env"),
    path_1.default.join(process.cwd(), ".env"),
];
const _envFile = _envCandidates.find((p) => fs_1.default.existsSync(p));
(0, dotenv_1.config)({ path: _envFile });
const express_1 = __importDefault(require("express"));
const promises_1 = __importDefault(require("fs/promises"));
const cors_1 = __importDefault(require("cors"));
const Constants_1 = require("../Modules/Constants");
const Logger_1 = require("../Modules/Logger");
const colorette_1 = require("colorette");
const Errors_1 = require("../Modules/Errors");
const Extensions_1 = require("../Modules/Extensions");
const mongoose_1 = __importDefault(require("mongoose"));
exports.mongoose = mongoose_1.default;
const Config_1 = require("../Backbone/Config");
const Resolving_1 = require("../Backbone/Logic/Internal/Resolving");
const Bot_1 = require("./Bot");
const Scheduler_1 = require("./Scheduler");
const Deleter_1 = require("./Deleter");
const mongodb_1 = require("mongodb");
exports.App = (0, express_1.default)()
    .disable("etag")
    .disable("x-powered-by")
    .use(express_1.default.json({ limit: Constants_1.BODY_SIZE_LIMIT }))
    .use(express_1.default.urlencoded({ limit: Constants_1.BODY_SIZE_LIMIT, extended: false }))
    .use((0, cors_1.default)({ origin: "*" }));
const requestTracker = new Map();
const cleanupTracker = () => {
    const now = Date.now();
    for (const [key, data] of requestTracker.entries()) {
        if (now - data.time > 10000)
            requestTracker.delete(key);
    }
};
setInterval(cleanupTracker, 30000);
exports.App.use((req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || '';
    const path = req.path.toLowerCase();
    const now = Date.now();
    const key = `${ip}:${path}`;
    const data = requestTracker.get(key) || { count: 0, time: now };
    if (now - data.time < 1000 && data.count > 30) {
        (0, Logger_1.warn)(`RateLimit 429 ip=${ip} path=${req.originalUrl} count=${data.count}`);
        return res.status(429).json({});
    }
    if (now - data.time > 1000) {
        data.count = 1;
        data.time = now;
    }
    else {
        data.count++;
    }
    requestTracker.set(key, data);
    const size = parseInt(req.headers['content-length'] || '0');
    if (size > 10 * 1024 * 1024) {
        (0, Logger_1.warn)(`PayloadTooLarge 413 ip=${ip} path=${req.originalUrl} size=${size}`);
        return res.status(413).json({});
    }
    const badPatterns = [
        /union.*select/i, /select.*from/i, /insert.*into/i, /update.*set/i,
        /delete.*from/i, /drop.*table/i, /create.*table/i, /exec.*\(/i,
        /eval.*\(/i, /script.*>/i, /onload=.*/i, /onerror=.*/i,
        /javascript:/i, /data:/i
    ];
    for (const pattern of badPatterns) {
        if (pattern.test(req.url) || pattern.test(JSON.stringify(req.body))) {
            (0, Logger_1.warn)(`BadPattern 400 ip=${ip} path=${req.originalUrl} pattern=${pattern}`);
            return res.status(400).json({});
        }
    }
    next();
});
exports.App.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});
process.on("uncaughtException", (Error) => {
    (0, Logger_1.err)(`Unhandled exception: ${Error.stack || Error.message}`);
});
process.on("unhandledRejection", (Reason) => {
    const Message = Reason instanceof Error ? Reason.stack || Reason.message : String(Reason);
    if (Message.includes("MongoNetworkTimeoutError") || Message.includes("MongoNetworkError") || Message.includes("connection timed out"))
        return;
    (0, Logger_1.err)(`Unhandled rejection: ${Message}`);
});
let StarDb;
const STAR_DB_NAME = process.env.STAR_DB_NAME || process.env.DB_NAME || "StumbleStar";
function createDate(year, month, day, hours, minutes = 0) {
    return new Date(year, month - 1, day, hours, minutes, 0, 0);
}
function MakeGradient() {
    const BaseHue = Math.floor(Math.random() * 360);
    const BaseSaturation = 70 + Math.random() * 20;
    const BaseLightness = 50 + Math.random() * 15;
    const EndHue = (BaseHue + 15 + Math.random() * 30) % 360;
    const EndSaturation = BaseSaturation + (Math.random() * 10 - 5);
    const EndLightness = BaseLightness + (Math.random() * 20 - 10);
    return [ConvertToHex(BaseHue, BaseSaturation, BaseLightness), ConvertToHex(EndHue, EndSaturation, EndLightness)];
}
function ConvertToHex(H, S, L) {
    const Saturation = S / 100;
    const Lightness = L / 100;
    const C = (1 - Math.abs(2 * Lightness - 1)) * Saturation;
    const X = C * (1 - Math.abs(((H / 60) % 2) - 1));
    const M = Lightness - C / 2;
    let R = 0, G = 0, B = 0;
    if (H >= 0 && H < 60) {
        R = C;
        G = X;
        B = 0;
    }
    else if (H >= 60 && H < 120) {
        R = X;
        G = C;
        B = 0;
    }
    else if (H >= 120 && H < 180) {
        R = 0;
        G = C;
        B = X;
    }
    else if (H >= 180 && H < 240) {
        R = 0;
        G = X;
        B = C;
    }
    else if (H >= 240 && H < 300) {
        R = X;
        G = 0;
        B = C;
    }
    else {
        R = C;
        G = 0;
        B = X;
    }
    const ToHex = (V) => Math.round((V + M) * 255)
        .toString(16)
        .padStart(2, "0");
    return `#${ToHex(R)}${ToHex(G)}${ToHex(B)}`;
}
async function LoadRoutes(Dir, Routes = []) {
    const Entries = await promises_1.default.readdir(Dir, { withFileTypes: true });
    await Promise.all(Entries.map(async (Entry) => {
        const FullPath = path_1.default.join(Dir, Entry.name);
        if (Entry.isDirectory()) {
            await LoadRoutes(FullPath, Routes);
        }
        else if (Entry.isFile() && (Entry.name.endsWith(".ts") || Entry.name.endsWith(".js"))) {
            try {
                (0, Logger_1.msg)(`LoadRoutes: importing ${FullPath}`);
                const Module = await Promise.resolve(`${path_1.default.resolve(FullPath)}`).then(s => __importStar(require(s)));
                if (Module.default?.App) {
                    Routes.push({ Path: Entry.name, Module: Module.default });
                }
            }
            catch (Err) {
                (0, Logger_1.warn)(`Failed loading ${(0, colorette_1.italic)(Entry.name)} (${FullPath}): ${Err.message}`);
            }
        }
    }));
    return Routes;
}
async function Start() {
    const isTranspiling = Symbol.for("ts-node.register.instance") in process ||
        process.argv.some((a) => a.endsWith(".ts")) ||
        !!process.env.TSX_TSCONFIG_PATH;
    const RoutesDir = isTranspiling
        ? path_1.default.join(".", "Routes")
        : path_1.default.join(".", "dist", "Routes");
    const dbUri = process.env.DATABASE_URI;
    if (!dbUri)
        throw new Error("DATABASE_URI is not defined. Check that Handlers/.env is loaded.");
    let client;
    const [DbConnection, RoutesList] = await Promise.all([
        mongoose_1.default.connect(dbUri, {
            dbName: STAR_DB_NAME,
            tls: true,
            tlsAllowInvalidCertificates: true,
            rejectUnauthorized: false,
            maxPoolSize: 20,
            minPoolSize: 2,
            socketTimeoutMS: 45000,
            connectTimeoutMS: 15000,
            serverSelectionTimeoutMS: 15000,
            heartbeatFrequencyMS: 30000,
            family: 4,
            retryWrites: true,
            retryReads: true,
        }),
        LoadRoutes(RoutesDir),
        (async () => {
            client = new mongodb_1.MongoClient(dbUri);
            await client.connect();
            StarDb = client.db(STAR_DB_NAME);
        })(),
    ]);
    exports.App.use((Req, Res, Next) => {
        if (Config_1.IS_MAINTENANCE) {
            return Res.status(503).json({});
        }
        Next();
    });
    exports.App.use(Extensions_1.Register);
    for (const { Path, Module } of RoutesList) {
        const MountPath = Module.DefaultAPI || "/";
        exports.App.use(MountPath, Module.App);
        const [Start, End] = MakeGradient();
        (0, Logger_1.msg)(`Loaded ${(0, colorette_1.italic)((0, Logger_1.toGradient)(Path, Start, End))}`);
    }
    exports.App.use((Req, Res) => {
        (0, Logger_1.warn)(`NotFound 404 ${Req.method} ${Req.originalUrl}`);
        Res.error(Errors_1.E_NotFound, Req.path);
    });
    exports.App.use((Err, Req, Res, Next) => {
        console.error(Err);
        Res.send(Errors_1.E_ServerError);
    });
    (0, Logger_1.msg)(`Connected to ${(0, colorette_1.gray)(Constants_1.PROJECT_NAME)} database (${STAR_DB_NAME})`);
    mongoose_1.default.connection.on("disconnected", () => (0, Logger_1.warn)("MongoDB disconnected, attempting to reconnect..."));
    mongoose_1.default.connection.on("reconnected", () => (0, Logger_1.msg)("MongoDB reconnected"));
    mongoose_1.default.connection.on("error", (e) => {
        if (e.message?.includes("timed out") || e.name === "MongoNetworkTimeoutError")
            return;
        (0, Logger_1.warn)(`MongoDB connection error: ${e.message}`);
    });
    exports.App.listen(Constants_1.PORT, () => {
        const [Start, End] = MakeGradient();
        (0, Resolving_1.StartLoop)();
        (0, Logger_1.msg)(`${(0, Logger_1.toGradient)(Constants_1.PROJECT_NAME, Start, End)} running on port ${(0, colorette_1.magenta)(Constants_1.PORT.toString())} ${Constants_1.IS_DEBUG ? (0, colorette_1.red)("(debug)") : ""}`);
    });
    const StartTime = new Date(new Date().getTime() + 10 * 60 * 1000);
    const TourId = new Date().getTime().toString();
    Bot_1.TournamentBot.Start();
    Scheduler_1.TournamentScheduler.Start();
    Deleter_1.TournamentCleaner.Start();
}
function GetStarDatabase() {
    if (!StarDb) {
        return null;
    }
    return StarDb;
}
Start().catch((Err) => {
    (0, Logger_1.err)(`Initialization failed: ${Err.stack || Err.message}`);
});
