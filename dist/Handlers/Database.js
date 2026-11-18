"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddGems = AddGems;
exports.RemoveGems = RemoveGems;
exports.CheckGems = CheckGems;
exports.CreateTournament = CreateTournament;
exports.CreateSignedUpUser = CreateSignedUpUser;
const BackboneUser_1 = require("../Models/BackboneUser");
const Tournament_1 = require("../Models/Tournament");
const uuid_1 = require("uuid");
const Logger_1 = require("../Modules/Logger");
const Extensions_1 = require("../Modules/Extensions");
const Server_1 = require("./Server");
const Config_1 = require("../Backbone/Config");
const WEBHOOK_URI = process.env.WEBHOOK_URI || "";

function getMapFriendlyName(sceneId) {
    const mapName = Object.keys(Config_1.Scenes).find((key) => Config_1.Scenes[key] === sceneId);
    return mapName || sceneId;
}

function getEmoteFriendlyName(emoteId) {
    if (emoteId <= -1000) {
        const mask = -(emoteId + 1000);
        const parts = [];
        if (mask === -1) {
            for (const emoteName in Config_1.EmoteEmojis) {
                parts.push(Config_1.EmoteEmojis[emoteName]);
            }
            return parts.join(" ");
        }
        for (const key in Config_1.EmoteGroupDefinitions) {
            const group = Config_1.EmoteGroupDefinitions[key];
            if ((mask & group.mask) !== 0) {
                for (const emoteName of group.emotes) {
                    parts.push(Config_1.EmoteEmojis[emoteName] ?? emoteName);
                }
            }
        }
        return parts.length > 0 ? parts.join(" ") : "None";
    }
    const emoteName = Object.keys(Config_1.Emotes).find(key => Config_1.Emotes[key] === emoteId);
    if (emoteName && Config_1.EmoteEmojis[emoteName]) {
        return Config_1.EmoteEmojis[emoteName];
    }
    return emoteName || `${emoteId}`;
}

const getPhaseTypeName = (phaseType) => {
    switch (phaseType) {
        case Config_1.TournamentPhaseType.RoundRobin:
            return "RR Group (Phases)";
        case Config_1.TournamentPhaseType.Arena:
            return "Arena";
        case Config_1.TournamentPhaseType.SingleEliminationBracket:
            return "SE Bracket";
        case Config_1.TournamentPhaseType.DoubleEliminationBracket:
            return "DE Bracket";
        case Config_1.TournamentPhaseType.DynamicBrackets:
            return "Dynamic Bracket";
        default:
            return "Brackets";
    }
};

async function AddGems(amount, userId) {
    try {
        const db = (0, Server_1.GetStarDatabase)();
        const users = db.collection("Users");
        const result = await users.updateOne({ id: parseInt(userId) }, { $inc: { "balances.3.amount": amount } });
        return result.modifiedCount > 0;
    }
    catch (error) {
        throw new Error("Erro ao adicionar gems ao usuário: " + error);
    }
}

async function RemoveGems(amount, userId) {
    try {
        const db = (0, Server_1.GetStarDatabase)();
        const users = db.collection("Users");
        const user = await users.findOne({ id: parseInt(userId) });
        if (!user)
            return false;
        const currentGems = user.balances?.[3]?.amount || 0;
        if (currentGems < amount)
            return false;
        const result = await users.updateOne({ id: parseInt(userId) }, { $inc: { "balances.3.amount": -amount } });
        return result.modifiedCount > 0;
    }
    catch (error) {
        throw new Error("Erro ao remover gems do usuário: " + error);
    }
}

async function CheckGems(userId, requiredAmount) {
    try {
        const db = (0, Server_1.GetStarDatabase)();
        const users = db.collection("Users");
        const user = await users.findOne({ id: parseInt(userId) });
        if (!user)
            return false;
        const currentGems = user.balances?.[3]?.amount || 0;
        return currentGems >= requiredAmount;
    }
    catch (error) {
        throw new Error("Erro ao verificar gems do usuário: " + error);
    }
}

async function SendWebhook(tournament) {
    if (!WEBHOOK_URI) {
        return;
    }
    try {
        const DEFAULT_IMAGE = "https://i.postimg.cc/xdHyVGgc/42fe1490fba16ebc2f945e4283140012.png";
        if (!tournament.TournamentImage)
            tournament.TournamentImage = DEFAULT_IMAGE;
        
        const hexColor = tournament.TournamentColor?.replace("#", "") || "16b9b3";
        const decimalColor = parseInt(hexColor.substring(0, 6), 16) || 1488587;

        const isFFA = tournament.PartySize === 1 && tournament.MaxPlayersPerMatch > 2;
        const modeText = isFFA
            ? Array(tournament.MaxPlayersPerMatch).fill("1").join("v")
            : `${tournament.PartySize}v${tournament.PartySize}`;

        const disabledEmotes = tournament.Properties?.DisabledEmotes || [];
        const emotesText = disabledEmotes.length > 0
            ? disabledEmotes.map((emoteId) => getEmoteFriendlyName(emoteId)).join(", ")
            : "All Enabled";

        const signupTimestamp = Math.floor(new Date(tournament.SignupStart).getTime() / 1000);
        const startTimestamp = Math.floor(new Date(tournament.StartTime).getTime() / 1000);

        const prizes = tournament.Prizes || [];
        const totalPrize = prizes.reduce((sum, p) => sum + p.amount, 0);

        const regionName = Config_1.TournamentRegion[tournament.Region] || "EU";

        const innerComponents = [
            {
                id: 781144298,
                type: 9,
                components: [
                    {
                        id: 837555851,
                        type: 10,
                        content: `# <:coral_blue_nobg:1563902567287627806> ${tournament.TournamentName}`
                    }
                ],
                accessory: {
                    id: 42177528,
                    type: 11,
                    media: {
                        url: tournament.TournamentImage
                    }
                }
            },
            {
                id: 936331954,
                type: 14,
                divider: true,
                spacing: 1
            },
            {
                id: 502267476,
                type: 10,
                content: `<:settings:1550038932266295367>  **- Overview**\n<:CoralLine1:1549020190493114449> **Region:** \`${regionName}\`\n<:CoralLine2:1549020239466078219> **Mode:** \`${modeText}\`\n<:CoralLine3:1549020290636587028> **Emotes:** ${emotesText}`
            },
            {
                id: 467085190,
                type: 14,
                divider: true,
                spacing: 1
            },
            {
                id: 908472485,
                type: 10,
                content: `<:stopwatch:1549021342232215612> **- Schedules**\n<:CoralLine1:1549020190493114449> **Signup Opens:** <t:${signupTimestamp}:D>\n<:CoralLine3:1549020290636587028> **Start Time:** <t:${startTimestamp}:D>`
            },
            {
                id: 276982301,
                type: 14,
                divider: true,
                spacing: 1
            },
            {
                id: 162379138,
                type: 10,
                content: `<:whitestumble:1549021546159407114> **- SignUps**\n<:CoralLine3:1549020290636587028> \`0/${tournament.MaxInvites}\` - (\`0/15 Teams\`)`
            }
        ];

        if (totalPrize > 0) {
            innerComponents.push(
                { id: 814989610, type: 14, divider: true, spacing: 1 },
                {
                    id: 208578876,
                    type: 10,
                    content: `<:rank:1549021386570203147> **- Leaderboard**\n<:CoralLine3:1549020290636587028> **PrizePool:** \`${totalPrize}\` <:bagogems:1549020119731015710>`
                }
            );
        }

        if (tournament.Phases && tournament.Phases.length > 0) {
            tournament.Phases.forEach((phase, index) => {
                const phaseTypeName = getPhaseTypeName(Number(phase.PhaseType));
                const mapNames = phase.Maps && phase.Maps.length > 0
                    ? phase.Maps.map((sceneId) => getMapFriendlyName(sceneId)).join(", ")
                    : "NA";

                innerComponents.push(
                    { id: 308021713 + index, type: 14, divider: true, spacing: 1 },
                    {
                        id: 749162782 + index,
                        type: 10,
                        content: `<:CoralUniverse:1550038884149108787> **- Phase(s) ${index + 1}**\n<:CoralLine1:1549020190493114449> ** Teams:** \`${phase.MaxTeams || "N/A"}\`\n<:CoralLine2:1549020239466078219> **Map:** \`${mapNames}\`\n<:CoralLine2:1549020239466078219> **Type:** \`${phaseTypeName}\`\n<:CoralLine3:1549020290636587028> **Rounds:** \`${phase.RoundCount || 1}\``
                    }
                );
            });
        }

        innerComponents.push(
            { id: 223234118, type: 14, divider: true, spacing: 1 },
            {
                id: 117932654,
                type: 10,
                content: "||<@&1546864975459524713>||"
            }
        );

        const payload = {
            content: "",
            tts: false,
            flags: 32768,
            attachments: [],
            embeds: [],
            components: [
                {
                    id: 733622869,
                    type: 17,
                    accent_color: decimalColor,
                    components: innerComponents,
                }
            ],
        };

        const webhookUrl = WEBHOOK_URI.replace("https://discord.com/api/webhooks/", "https://discord.com/api/v10/webhooks/") +
            "?wait=true&with_components=true";

        const response = await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Webhook failed: ${response.status} - ${errorText}`);
        }
    }
    catch (err) {
        throw err;
    }
}

async function CreateTournament(tournamentData) {
    const SignupStart = tournamentData.SignupStart ?? new Date(tournamentData.StartTime.getTime() - 60 * 60 * 1000);
    const tournament = new Tournament_1.Tournament({
        ...tournamentData,
        SignupStart
    });
    const saved = await tournament.save();
    await SendWebhook(saved);
    return saved;
}

async function GenerateUserId() {
    const UsersCollection = BackboneUser_1.BackboneUser.collection;
    let unique = false;
    let userId = "";
    while (!unique) {
        userId = Math.floor(10000 + Math.random() * 90000).toString();
        const exists = await UsersCollection.findOne({ UserId: userId });
        if (!exists)
            unique = true;
    }
    return userId;
}

async function CreateSignedUpUser(Times, TournamentId) {
    const users = [];
    const DBTour = await Tournament_1.Tournament.findOne({ TournamentId });
    if (!DBTour) {
        (0, Logger_1.msg)("Please provide a valid tournamentid :)");
        return;
    }
    const partySize = DBTour.PartySize;
    for (let i = 0; i < Times / partySize; i++) {
        const partyCode = (0, uuid_1.v4)();
        const partyMembers = [];
        const AcceptedAt = new Date();
        for (let j = 0; j < partySize; j++) {
            const UserId = await GenerateUserId();
            const Username = `stumblehit#${Math.random().toString(36).substring(2, 8)}`;
            const IsPartyLeader = j === 0;
            partyMembers.push({
                UserId,
                Username,
                Status: Config_1.TournamentUserStatus.Confirmed,
                IsPartyLeader,
            });
        }
        for (const member of partyMembers) {
            const user = new BackboneUser_1.BackboneUser({
                Username: member.Username,
                UserId: member.UserId,
                Tournaments: {
                    [TournamentId]: {
                        SignedUp: true,
                        InviteId: (0, Extensions_1.GenerateInviteId)(),
                        Status: Config_1.TournamentUserStatus.Confirmed,
                        AcceptedAt,
                        PartyCode: partyCode,
                        KnockedOut: false,
                        PartyMembers: partyMembers,
                        UserMatch: null,
                        UserMatches: [],
                        UserPosition: [],
                        FinalPlace: 0,
                    },
                },
            });
            users.push(user.save());
        }
    }
    return await Promise.all(users);
}
