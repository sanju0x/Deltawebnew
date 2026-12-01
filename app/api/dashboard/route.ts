import { recordActivity } from "@/lib/site-activity";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mysql";
import { dashboardError, dashboardSession, freshHeartbeat, managedGuilds, presenceFilter } from "@/lib/dashboard-auth";
import { getDiscordClientId } from "@/lib/admin-auth";
import { managementRole } from "@/lib/server-config-schema";

export async function GET(request: NextRequest) {
  try {
    const session = await dashboardSession(request);
    const guilds = await managedGuilds(session.accessToken);
    const present = await (await getDb()).collection("bot_guilds")
      .find(presenceFilter(guilds.map(guild => guild.id))).project({ guildId: 1, seenAt: 1 }).toArray();
    const known = new Set(present.map(record => record.guildId ?? record._id));
    const ready = new Set(present.filter(record => freshHeartbeat(record.seenAt)).map(record => record.guildId ?? record._id));
    const priority = ["Owner", "Administrator", "Manage Server"];
    const servers = guilds.map((guild) => ({
      id: guild.id, name: guild.name, icon: guild.icon, role: managementRole(guild), available: ready.has(guild.id), awaitingSync: known.has(guild.id) && !ready.has(guild.id),
    })).sort((a, b) => Number(b.available) - Number(a.available)
      || priority.indexOf(a.role!) - priority.indexOf(b.role!) || a.name.localeCompare(b.name));
    await recordActivity("Dashboard", "Opened server list", session.userId);
    return NextResponse.json({ clientId: getDiscordClientId(), user: { id: session.userId, name: session.username, avatar: session.avatar ?? null }, guilds: servers }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return dashboardError(error); }
}
