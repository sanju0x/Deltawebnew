import { recordActivity } from "@/lib/site-activity";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { dashboardError, dashboardSession, managedGuilds } from "@/lib/dashboard-auth";
import { getDiscordClientId } from "@/lib/admin-auth";
import { managementRole } from "@/lib/server-config-schema";

export async function GET(request: NextRequest) {
  try {
    const session = await dashboardSession(request);
    const guilds = await managedGuilds(session.accessToken);
    const present = await (await getDb()).collection("bot_guilds").find({ guildId: { $in: guilds.map((guild) => guild.id) } }).project({ guildId: 1, seenAt: 1, memberCount: 1 }).toArray();
    // Legacy imports can contain duplicate guild records. Always use the newest
    // heartbeat, regardless of MongoDB's document iteration order.
    const presence = new Map<string, (typeof present)[number]>();
    for (const guild of present) {
      const previous = presence.get(guild.guildId);
      const seenAt = new Date(guild.seenAt).getTime();
      const previousSeenAt = previous ? new Date(previous.seenAt).getTime() : NaN;
      if (Number.isFinite(seenAt) && (!Number.isFinite(previousSeenAt) || seenAt > previousSeenAt)) presence.set(guild.guildId, guild);
    }
    const freshAfter = Date.now() - 120000;
    const priority = ["Owner", "Administrator", "Manage Server"];
    const servers = guilds.map((guild) => ({
      id: guild.id, name: guild.name, icon: guild.icon, role: managementRole(guild),
      available: new Date(presence.get(guild.id)?.seenAt || 0).getTime() > freshAfter,
      memberCount: Number(presence.get(guild.id)?.memberCount || 0),
    })).sort((a, b) => Number(b.available) - Number(a.available)
      || priority.indexOf(a.role!) - priority.indexOf(b.role!) || a.name.localeCompare(b.name));
    await recordActivity("Dashboard", "Opened server list", session.userId);
    return NextResponse.json({ clientId: getDiscordClientId(), user: { id: session.userId, name: session.username, avatar: session.avatar ?? null }, guilds: servers }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return dashboardError(error); }
}
