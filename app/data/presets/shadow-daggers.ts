import { DATA, type Pickup, type PickupTag } from "../campaign";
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
const ACT_3 = "act-3--the-jungles-machinarium";

// shortcut: unverified in game, copied from the guide's Equipment section.
const DAGGER_REGEX = '"!(uiv)" "dagger|mov|[egdl] da.* to a"';

// Never skipped: skill/ascendancy points, permanent character upgrades, choices.
const NEVER_SKIP_TAGS: PickupTag[] = [
	"passive-points",
	"ascendancy",
	"permanent",
];
const CHOICE = /choice|choose/i;

// Directly used by the guides: every gem, plus the currency and runes the
// weapon-crafting guide spends (Artificer's for sockets, Alchemy/Regal/Exalted).
const GEM_TAGS: PickupTag[] = [
	"skill-gem",
	"support-gem",
	"spirit-gem",
];
const CRAFTING_INPUT =
	/Transmutation|Augmentation|Alchemy|Regal Orb|Exalted Orb|Artificer's Orb|Rune/;

// Act 1 gem sources are listed one by one in the guide; these are not among them.
// shortcut: Acts 2-4 gem sources are not readable on the guide page, so all stay.
const UNLISTED_GEMS = [
	"act-1--island-of-ogham|the-red-vale|uncut-skill-gem-level-2",
	"act-1--island-of-ogham|the-grim-tangle|uncut-support-gem",
	"act-1--island-of-ogham|freythorn|uncut-support-gem-level-1",
	"act-1--island-of-ogham|ogham-village|uncut-skill-gem-lvl-5",
	"act-1--island-of-ogham|the-manor-ramparts|uncut-skill-gem-level-5",
];

// Not tagged as upgrades or choices, but needed by something that is, or by
// the crafting guide (Refined Arms, Blacksmith's chest, Forgotten Riches).
const KEEP = [
	"act-1--island-of-ogham|the-red-vale|weapon-upgrade-lvl-5",
	"act-1--island-of-ogham|mausoleum-of-the-praetor|gold-plus-a-rare-item",
	"act-1--island-of-ogham|ogham-village|salvage-bench-unlock",
	"act-2--the-vastiri-desert-keth|the-bone-pits|sun-clan-relic", // Valley of the Titans charm slot
	"act-2--the-vastiri-desert-keth|keth|kabala-clan-relic", // Valley of the Titans charm slot
	"act-3--the-jungles-machinarium|the-azak-bog|charm-thawing-staunching-antidote-dousing-or-grounding", // pick-one charm
	"act-3--the-jungles-machinarium|utzaal-past|sacrificial-heart", // Aggorat points
	"act-3--the-jungles-machinarium|aggorat|sacrificial-heart", // Aggorat points
	"act-4--karui-archipelago|abandoned-prison|chapel-key", // flask recovery statue
];

const UNLISTED = new Set(UNLISTED_GEMS);
const KEPT = new Set(KEEP);

function isUsed(actId: string, areaId: string, pickup: Pickup): boolean {
	if (pickup.tags.some((tag) => NEVER_SKIP_TAGS.includes(tag))) return true;
	if (CHOICE.test(`${pickup.item} ${pickup.source}`)) return true;
	const key = `${actId}|${areaId}|${pickup.id}`;
	if (KEPT.has(key)) return true;
	if (UNLISTED.has(key)) return false;
	return (
		pickup.tags.some((tag) => GEM_TAGS.includes(tag)) ||
		CRAFTING_INPUT.test(pickup.item)
	);
}

// Interludes are skipped over until Acts 5 and 6 are known.
const zoneSkips: Record<
	string,
	Record<
		string,
		{
			skipPickups: string[];
		}
	>
> = {};
for (const act of DATA) {
	if (act.id === "interludes") continue;
	const zones: Record<
		string,
		{
			skipPickups: string[];
		}
	> = {};
	for (const area of act.areas) {
		const skipPickups = area.pickups
			.filter((pickup) => !isUsed(act.id, area.id, pickup))
			.map((pickup) => pickup.id);
		if (skipPickups.length > 0)
			zones[area.id] = {
				skipPickups,
			};
	}
	zoneSkips[act.id] = zones;
}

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
		"- Take the first dagger but DON'T equip it",
		"- Respawn at checkpoint for a second dagger and dual wield",
		"- Equip the Basket Trap from the next chest in weapon set 2",
		"- Kill the Miller with Shrapnel Trap + dagger auto attacks",
		"- Renly gives Viper Strike",
		"- Weapon set 1: Viper Strike, Blade of Night, Pestilent Volley",
		"- Weapon set 2: Ethereal Knives",
	],
	[`${ACT_1}|clearfell`]: [
		"- Lvl 1 gem: Ethereal Knives",
		"- Lvl 1-5: Shroud > Ethereal Knives > Viper Strike",
	],
	[`${ACT_1}|the-mud-burrow`]: [
		"- The Devourer lvl 2 gem: upgrade Viper Strike",
		"- Support gem: Escalating Poison on Viper Strike",
	],
	[`${ACT_1}|the-grelwood`]: [
		"- The Brambleghast lvl 2 gem: upgrade Ethereal Knives",
		"- Areagne support gem: Brutality I on Ethereal Knives",
	],
	[`${ACT_1}|the-red-vale`]: [
		"- The Rust King lvl 3 gem -> Blade of Night",
		"- Lvl 6-13: Shroud > Blade of Night",
		"- Use Blade of Night and Ethereal Knives from stealth",
		"- Don't Shroud directly onto mobs",
		"- Vendor target: magic Crone Knife (lvl 5)",
	],
	[`${ACT_1}|the-grim-tangle`]: [
		"- League mechanic lvl 3 gem: Pestilent Volley",
	],
	[`${ACT_1}|cemetery-of-the-eternals`]: [
		"- Count Lachlann lvl 3 gem: upgrade Viper Strike",
	],
	[`${ACT_1}|tomb-of-the-consort`]: [
		"- Haunted Treasure support gem: Lightning Attunement on Blade of Night",
	],
	[`${ACT_1}|mausoleum-of-the-praetor`]: [
		"- Forgotten Riches support gem: Innervate on Blade of Night",
	],
	[`${ACT_1}|the-hunting-grounds`]: [
		"- Dryadic Ritual support gem: Concentrated Area on Viper Strike",
	],
	[`${ACT_1}|freythorn`]: [
		"- Spirit gem: Jagged Edge",
	],
	[`${ACT_1}|ogham-farmlands`]: [
		"- Gem upgrade priority: Viper Strike > Blade of Night > Ethereal Knives > Pestilent Volley > Shroud",
	],
	[`${ACT_1}|ogham-village`]: [
		"- The Executioner support gem: Retreat I on Ethereal Knives",
		"- Vendor target: Simple Dagger (lvl 10)",
	],
	[`${ACT_1}|the-manor-ramparts`]: [
		"- The Gallows support gem: Conceal on Shroud",
	],
	[`${ACT_2}|vastiri-outskirts`]: [
		"- Vendor target: Skinning Knife (lvl 16)",
		"- Weapon mods: %IPD/flat phys > flat lightning > +# melee skills > flat fire/cold",
	],
	[`${ACT_3}|sandswept-marsh`]: [
		"- Vendor target: Obsidian Dagger (lvl 33)",
	],
	[`${ACT_2}|trial-of-sekhemas`]: [
		"- Take Assassin",
		"- Prospero's Blade first",
		"- Then Reaper's Touch + Soul Collector at the lvl 60 Barya",
		"- Prospero's Coin prefixes: max Energy Shield %, extra Impale extraction, faster damaging ailments, max darkness, movement speed",
		"- Prospero's Coin suffixes: Physical Damage with Hits is Lucky, +1 Poison at the same time",
	],
});

export const SHADOW_DAGGERS = buildPreset({
	id: "shadow-daggers",
	label: "Shadow: Daggers (Assassin)",
	description:
		"Campaign Default plus gem, weapon, and ascendancy notes for the Shadow daggers leveling build. Skips rewards the guide never uses; keeps gems, crafting currency, points, permanents, and choices.",
	levels: campaignDefaultLevels,
	notes: zoneNotes,
	actNotes: CAMPAIGN_DEFAULT.actNotes,
	acts: Object.fromEntries(
		Object.entries(zoneSkips).map(([id, zones]) => [
			id,
			{
				zones,
				regex: DAGGER_REGEX,
			},
		]),
	),
});
