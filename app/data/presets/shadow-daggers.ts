import { buildPreset } from "./build-preset";
import {
	CAMPAIGN_DEFAULT,
	campaignDefaultLevels,
	campaignDefaultNotes,
} from "./campaign-default";

// Source: https://mobalytics.gg/poe-2/builds/shadow-daggers-league-starter
// Interludes are intentionally untouched until Acts 5 and 6 are known.

const ACT_1 = "act-1--island-of-ogham";
const ACT_2 = "act-2--the-vastiri-desert-keth";

// shortcut: unverified in game, copied from the guide's Equipment section.
const DAGGER_REGEX = '"!(uiv)" "dagger|mov|[egdl] da.* to a"';

/** Appends build lines after the default preset's lines for the same key. */
function extend(
	base: Record<string, string[]>,
	extra: Record<string, string[]>,
): Record<string, string[]> {
	const out = {
		...base,
	};
	for (const [key, lines] of Object.entries(extra)) {
		out[key] = [
			...(base[key] ?? []),
			...lines,
		];
	}
	return out;
}

const zoneNotes = extend(campaignDefaultNotes, {
	[`${ACT_1}|the-riverbank`]: [
		"Take the first dagger but DON'T equip it. Respawn at checkpoint for a second dagger and dual wield. Equip the Basket Trap from the next chest in weapon set 2.",
		"Kill the Miller with Shrapnel Trap + dagger auto attacks. Renly gives Viper Strike.",
	],
	[`${ACT_1}|clearfell`]: [
		"Lvl 1 gem: Ethereal Knives.",
	],
	[`${ACT_1}|the-mud-burrow`]: [
		"The Devourer lvl 2 gem: upgrade Viper Strike.",
		"Support gem: Escalating Poison on Viper Strike.",
	],
	[`${ACT_1}|the-grelwood`]: [
		"The Brambleghast lvl 2 gem: upgrade Ethereal Knives.",
		"Areagne support gem: Brutality I on Ethereal Knives.",
	],
	[`${ACT_1}|the-red-vale`]: [
		"The Rust King lvl 3 gem: Blade of Night.",
	],
	[`${ACT_1}|the-grim-tangle`]: [
		"League mechanic lvl 3 gem: Pestilent Volley.",
	],
	[`${ACT_1}|cemetery-of-the-eternals`]: [
		"Count Lachlann lvl 3 gem: Pounce.",
	],
	[`${ACT_1}|tomb-of-the-consort`]: [
		"Haunted Treasure support gem: Lightning Attunement on Blade of Night.",
	],
	[`${ACT_1}|mausoleum-of-the-praetor`]: [
		"Forgotten Riches support gem: Innervate on Blade of Night.",
	],
	[`${ACT_1}|the-hunting-grounds`]: [
		"Dryadic Ritual support gem: Concentrated Area on Viper Strike.",
	],
	[`${ACT_1}|freythorn`]: [
		"Spirit gem: Herald of Thunder, so Blade of Night one-shots.",
	],
	[`${ACT_1}|ogham-farmlands`]: [
		"Lvl 4 gems: upgrade Viper Strike > Blade of Night > Ethereal Knives.",
	],
	[`${ACT_1}|ogham-village`]: [
		"The Executioner support gem: Retreat I on Ethereal Knives.",
	],
	[`${ACT_1}|the-manor-ramparts`]: [
		"The Gallows support gem: Conceal on Shroud.",
	],
	[`${ACT_2}|trial-of-sekhemas`]: [
		"Assassin. Take Prospero's Blade first, then Reaper's Touch + Soul Collector at the lvl 60 Barya.",
	],
});

const actNotes = extend(CAMPAIGN_DEFAULT.actNotes ?? {}, {
	[ACT_1]: [
		"Shadow (Assassin) daggers. Lvl 1-5: Shroud, Ethereal Knives, Viper Strike. Lvl 6-13: Blade of Night.",
		"Use Blade of Night and Ethereal Knives from stealth. Don't Shroud directly onto mobs.",
		"Weapon set 1: Viper Strike, Blade of Night, Pestilent Volley. Weapon set 2: Ethereal Knives.",
		"Daggers: Glass Shank lvl 1, Crone Knife lvl 5, Simple Dagger lvl 10. Prefer %IPD/flat phys > flat lightning > +# melee skills > flat fire/cold.",
	],
	[ACT_2]: [
		"Gem upgrade priority: Viper Strike > Blade of Night > Ethereal Knives > Pestilent Volley.",
	],
});

export const SHADOW_DAGGERS = buildPreset({
	id: "shadow-daggers",
	label: "Shadow: Daggers (Assassin)",
	description:
		"Campaign Default plus gem, weapon, and ascendancy notes for the Shadow daggers leveling build.",
	levels: campaignDefaultLevels,
	notes: zoneNotes,
	actNotes,
	acts: Object.fromEntries(
		[
			ACT_1,
			ACT_2,
			"act-3--the-jungles-machinarium",
			"act-4--karui-archipelago",
		].map((id) => [
			id,
			{
				regex: DAGGER_REGEX,
			},
		]),
	),
});
