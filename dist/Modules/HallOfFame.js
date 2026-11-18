"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendHallOfFameEmbed = SendHallOfFameEmbed;
exports.GenerateHallOfFame = GenerateHallOfFame;
const BackboneUser_1 = require("../Models/BackboneUser");
const Logger_1 = require("./Logger");
async function SendHallOfFameEmbed(tournament, topPlayers) {
    const url = process.env.HALL_OF_FAME_WEBHOOK_URI || "";
    if (!url) {
        (0, Logger_1.warn)("HallOfFame: HALL_OF_FAME_WEBHOOK_URI not set");
        return;
    }
    try {
        const top10 = topPlayers.slice(0, 10);
        if (top10.length === 0) {
            (0, Logger_1.warn)("HallOfFame: no players to show");
            return;
        }
        let description = "**Top 10**\n\n";
        for (const player of top10) {
            const medal = player.position === 1 ? "🥇" : player.position === 2 ? "🥈" : player.position === 3 ? "🥉" : "•";
            description += `${medal} **${player.position}º** - ${player.nick}\n`;
        }
        const hexColor = (tournament.TournamentColor || "#5865F2").replace("#", "").substring(0, 6);
        const embed = {
            title: tournament.TournamentName,
            description,
            color: parseInt(hexColor, 16),
            thumbnail: tournament.TournamentImage ? { url: tournament.TournamentImage } : undefined,
            timestamp: new Date().toISOString(),
            footer: { text: "Hall da Fama" },
        };
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ embeds: [embed] }),
        });
        if (!res.ok) {
            const text = await res.text();
            (0, Logger_1.warn)(`HallOfFame webhook failed: ${res.status} - ${text}`);
            return;
        }
        (0, Logger_1.msg)(`Hall of Fame sent for: ${tournament.TournamentName}`);
    }
    catch (error) {
        (0, Logger_1.warn)(`HallOfFame failed: ${error}`);
    }
}
async function GenerateHallOfFame(tournament, winnerUserIds) {
    try {
        const tournamentId = tournament.TournamentId.toString();
        if (!winnerUserIds.length) {
            (0, Logger_1.warn)("HallOfFame: no winner ids");
            return;
        }
        const topPlayers = [];
        const phaseId = tournament.CurrentPhaseId || 1;
        const allUsers = await BackboneUser_1.BackboneUser.find({
            [`Tournaments.${tournamentId}.SignedUp`]: true,
        }).lean();
        const teamMap = new Map();
        for (const user of allUsers) {
            const data = user.Tournaments.get
                ? user.Tournaments.get(tournamentId)
                : user.Tournaments[tournamentId];
            if (!data)
                continue;
            const pos = data.UserPosition?.find((p) => p.phaseid === phaseId);
            if (!pos || pos.rankposition <= 0)
                continue;
            let leaderId = user.UserId;
            if (data.PartyMembers?.length) {
                const leader = data.PartyMembers.find((m) => m.IsPartyLeader);
                if (leader)
                    leaderId = leader.UserId;
            }
            if (teamMap.has(leaderId))
                continue;
            const nick = tournament.PartySize > 1 && data.PartyMembers?.length
                ? data.PartyMembers.map((m) => m.Username).join(" & ")
                : user.Username;
            teamMap.set(leaderId, { nick, rank: pos.rankposition, userId: user.UserId });
        }
        for (const uid of winnerUserIds) {
            const winner = allUsers.find((u) => u.UserId === uid);
            if (!winner)
                continue;
            const data = winner.Tournaments.get
                ? winner.Tournaments.get(tournamentId)
                : winner.Tournaments[tournamentId];
            const nick = tournament.PartySize > 1 && data?.PartyMembers?.length
                ? data.PartyMembers.map((m) => m.Username).join(" & ")
                : winner.Username;
            teamMap.set(uid, { nick, rank: 1, userId: uid });
        }
        for (const [, val] of teamMap) {
            topPlayers.push({ position: val.rank, nick: val.nick, userId: val.userId });
        }
        topPlayers.sort((a, b) => a.position - b.position);
        if (topPlayers.length === 0 || topPlayers[0].position !== 1) {
            const winner = allUsers.find((u) => winnerUserIds.includes(u.UserId));
            if (winner)
                topPlayers.unshift({ position: 1, nick: winner.Username, userId: winner.UserId });
        }
        await SendHallOfFameEmbed(tournament, topPlayers);
    }
    catch (error) {
        (0, Logger_1.warn)(`HallOfFame generate failed: ${error}`);
    }
}
