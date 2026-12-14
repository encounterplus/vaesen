#!/usr/bin/env python3
# Writes forms/*.json and forms/partials/*.json. The forms are defined here as data so the repeated
# pieces (a range, a skill bonus list, the name and reference group of a copy) stay identical.
# Run it after changing it: python3 scripts/dev/forms.py
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
FORMS = ROOT / "forms"

SKILLS = ["agility", "closeCombat", "force", "medicine", "rangedCombat", "stealth",
          "investigation", "learning", "vigilance", "inspiration", "manipulation", "observation"]
ATTRIBUTES = {"physique": ["agility", "closeCombat", "force"], "precision": ["medicine", "rangedCombat", "stealth"],
              "logic": ["investigation", "learning", "vigilance"], "empathy": ["inspiration", "manipulation", "observation"]}


def cap(s):
    return s[0].upper() + s[1:]


def group(*fields, title=None, **extra):
    section = {"type": "group", "fields": list(fields)}
    if title:
        section["title"] = title
    section.update(extra)
    return section


def text(attribute, title=None, placeholder=None):
    field = {"attribute": attribute}
    if title:
        field["title"] = title
    if placeholder:
        field["placeholder"] = placeholder
    return field


def area(attribute, lines=None, placeholder=None):
    field = {"type": "textArea", "attribute": attribute}
    if lines:
        field["custom"] = {"lines": lines}
    if placeholder:
        field["placeholder"] = placeholder
    return field


def number(attribute, title, **extra):
    return {"title": title, "type": "number", "attribute": attribute, **extra}


def picker(attribute, title, type_):
    return {"title": title, "type": "picker", "attribute": attribute, "attributeType": type_}


def multi(attribute, title, type_):
    return {"title": title, "type": "multiPicker", "attribute": attribute, "attributeType": type_}


def toggle(attribute, title):
    return {"title": title, "type": "toggle", "attribute": attribute}


def tags(attribute, title, type_=None):
    field = {"title": title, "type": "tags", "attribute": attribute}
    if type_:
        field["attributeType"] = type_
    return field


def name_field():
    return text("name", placeholder="Common.Name")


def description():
    return group(area("descr"), title="Common.Description")


def notes():
    return group(area("notes"), title="Common.Notes")


def range_fields(prefix):
    return {"type": "hStack", "fields": [number(f"{prefix}.min", "Common.RangeFrom"), number(f"{prefix}.max", "Common.RangeTo")]}


def bonus_list(attribute):
    return {"title": "Common.Bonuses", "type": "list", "attribute": attribute,
            "custom": {"itemDetail": "{{test|map: 'Test'}} {{value|default: 0|signed}} {{note}}"},
            "form": {"title": "Common.Bonus", "partial": "skill-bonus"}}


def reference_group(entity):
    return group({"title": "Common.Reference", "type": "reference", "attribute": "reference", "attributeType": entity})


def write(path, form):
    path = FORMS / path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(form, indent=2, ensure_ascii=False) + "\n")


# ---------------------------------------------------------------- partials

write("partials/feature.json", {"sections": [group(name_field()), group(area("text", 8), title="Common.Description")]})

write("partials/skill-bonus.json", {"sections": [
    {"title": "Common.Test", "type": "picker", "attribute": "test", "attributeType": "Test"},
    group(number("value", "Common.Dice"), text("note", "Common.When", "Common.WhenPlaceholder")),
]})

write("partials/attack.json", {"sections": [
    group(name_field()),
    group(text("damage", "Common.Damage"), range_fields("range"), picker("stat", "Common.RollsWith", "VaesenStat"), text("note", "Common.Note")),
]})

write("partials/vaesen-condition.json", {"sections": [
    group(name_field(), number("modifier", "Common.Modifier")),
    group(area("text", 4, "Vaesen.ConditionBehavior"), title="Common.Description"),
]})

write("partials/relationship.json", {"sections": [
    group(text("name", placeholder="Character.RelationshipWith")),
    group(area("text", 3)),
]})

write("partials/weapon-copy.json", {"sections": [
    group(name_field()),
    group(picker("category", "Common.Category", "WeaponCategory"), number("damage", "Common.Damage"), range_fields("range"),
          number("bonus", "Common.Bonus"), multi("skills", "Common.Skills", "Skill")),
    reference_group("Weapon"),
]})

write("partials/item-copy.json", {"sections": [
    group(name_field()),
    group(number("bonus", "Common.Bonus"), multi("skills", "Common.Skills", "Skill"), text("effect", "Common.Effect")),
    reference_group("Item"),
]})

write("partials/power-copy.json", {"sections": [
    group(name_field()),
    group(picker("category", "Common.Category", "PowerCategory"), picker("resist", "Power.ResistedWith", "Test")),
    reference_group("Power"),
]})

write("partials/talent-copy.json", {"sections": [
    group(name_field()),
    bonus_list("bonuses"),
    reference_group("Talent"),
]})

write("partials/injury-copy.json", {"sections": [
    group(name_field()),
    group(toggle("healed", "Injury.Healed"), toggle("permanent", "Injury.Permanent")),
    group(picker("kind", "Common.Type", "InjuryKind"), number("roll", "Injury.Roll"), toggle("deadly", "Injury.FatalOrChronic"),
          text("timeLimit", "Injury.TimeLimit")),
    # a nested form is a field, never a section: it sits in the effect's group
    group(picker("effect.type", "Injury.Effect", "InjuryEffect"), text("effect.name", "Common.Name"),
          {"title": "Common.Bonus", "type": "form", "attribute": "effect.bonus",
           "text": "{{effect.bonus.test|map: 'Test'}} {{effect.bonus.value|signed}}",
           "form": {"title": "Common.Bonus", "partial": "skill-bonus"}},
          title="Injury.Effect"),
    reference_group("CriticalInjury"),
]})

write("partials/upgrade-copy.json", {"sections": [
    group(name_field()),
    group(picker("category", "Common.Category", "UpgradeCategory"), number("rank", "Upgrade.Rank"), toggle("used", "Upgrade.UsedThisMystery")),
    group(area("function", 3), title="Upgrade.Function"),
    group(area("asset", 3), title="Upgrade.Asset"),
    reference_group("Upgrade"),
]})

magic_fields = [
    group(number("data.magic.value", "Test.Magic")),
    {"title": "Entity.Power.many", "type": "list", "attribute": "data.magic.powers", "attributeType": "Power",
     "custom": {"map": {"category": "data.category", "resist": "data.resist"}, "itemDetail": "{{category|map: 'PowerCategory'}}"},
     "form": {"title": "Entity.Power", "partial": "power-copy"}},
]

weapon_list = {"title": "Common.Weapons", "type": "list", "attribute": "data.weapons", "attributeType": "Weapon",
               "custom": {"map": {"category": "data.category", "damage": "data.damage", "range": "data.range", "bonus": "data.bonus", "skills": "data.skills"},
                          "itemDetail": "{{'Common.Damage'|l}} {{damage|default: '-'}} · {{bonus|signed}}"},
               "form": {"title": "Entity.Weapon", "partial": "weapon-copy"}}


def skills_group(title="Common.Skills"):
    return group(*[number(f"data.skills.{s}", f"Skill.{cap(s)}") for s in SKILLS], title=title)


def attributes_group():
    return group(*[number(f"data.attributes.{a}", f"Attribute.{cap(a)}") for a in ATTRIBUTES], title="Common.Attributes")


# ---------------------------------------------------------------- vaesen

write("vaesen.json", {"sections": [
    {"title": "Common.Category", "type": "picker", "attribute": "data.category", "attributeType": "VaesenCategory"},
    group(area("data.diary", 6), text("data.diaryCredit", placeholder="Vaesen.DiaryCredit"), title="Vaesen.Diary"),
    description(),
    group(number("data.stats.might", "VaesenStat.Might"), number("data.stats.bodyControl", "VaesenStat.BodyControl"),
          number("data.stats.magic", "VaesenStat.Magic"), number("data.stats.manipulation", "VaesenStat.Manipulation"),
          number("data.fear.initial", "Vaesen.FearInitial"), number("data.fear.subsequent", "Vaesen.FearSubsequent"),
          number("data.protection", "Common.Protection"), title="Vaesen.Characteristics"),
    group(number("data.initiative.cards", "Vaesen.InitiativeCards", placeholder="1"), toggle("data.initiative.keepBest", "Vaesen.KeepBestCard"),
          text("data.actions", "Vaesen.Actions", "Vaesen.ActionsPlaceholder"), title="Common.Initiative"),
    {"title": "Vaesen.MagicalPowers", "type": "list", "attribute": "data.powers",
     "form": {"title": "Vaesen.MagicalPower", "partial": "feature"}},
    {"title": "Vaesen.Combat", "type": "list", "attribute": "data.attacks",
     "custom": {"itemDetail": "{{'Common.Damage'|l}} {{damage|default: '-'}} · {{'Common.Range'|l}} {% include 'range.md' range %}"},
     "form": {"title": "Common.Attack", "partial": "attack"}},
    {"title": "Common.Conditions", "type": "list", "attribute": "data.conditions",
     "custom": {"itemDetail": "{{modifier|signed}}"},
     "form": {"title": "Common.Condition", "partial": "vaesen-condition"}},
    group(number("data.conditionTrack.maximum", "Vaesen.ConditionCount"), number("data.conditionTrack.current", "Vaesen.ConditionsMarked"),
          title="Vaesen.ConditionTrack"),
    group(area("data.secret", 6), title="Vaesen.Secret"),
    group(area("data.ritual", 6), title="Vaesen.Ritual"),
    group(area("data.conflicts", 6, "Vaesen.ConflictsPlaceholder"), title="Vaesen.ExamplesOfConflicts"),
    group(area("data.magicItems", 4), title="Vaesen.MagicItems"),
    notes(),
]})

# ---------------------------------------------------------------- npc

write("npc.json", {"sections": [
    {"title": "Npc.Kind", "type": "picker", "attribute": "data.kind", "attributeType": "NpcKind"},
    group(text("data.role", "Npc.Role"), text("data.quote", "Npc.Quote")),
    description(),
    dict(attributes_group(), hiddenIf="data.kind == 'animal'"),
    dict(skills_group(), hiddenIf="data.kind == 'animal'"),
    group(number("data.stats.might", "VaesenStat.Might"), number("data.stats.bodyControl", "VaesenStat.BodyControl"),
          title="NpcKind.Animal", visibleIf="data.kind == 'animal'"),
    group(number("data.toughness.physical.maximum", "Common.PhysicalToughness"), number("data.toughness.physical.current", "Npc.PhysicalLeft"),
          number("data.toughness.mental.maximum", "Common.MentalToughness"), number("data.toughness.mental.current", "Npc.MentalLeft"),
          title="Common.Toughness"),
    {"title": "Common.Attacks", "type": "list", "attribute": "data.attacks",
     "custom": {"itemDetail": "{{'Common.Damage'|l}} {{damage|default: '-'}}"},
     "form": {"title": "Common.Attack", "partial": "attack"}},
    weapon_list,
    group(area("data.equipment", 2), title="Npc.Equipment"),
    group(text("data.traits", placeholder="Npc.Traits"), title="Npc.Traits"),
    *magic_fields,
    notes(),
]})

# ---------------------------------------------------------------- character

write("character.json", {"tabs": [
    {"title": "Character.TabCharacter", "icon": "person", "sections": [
        group(picker("data.archetype", "Entity.Archetype", "Archetype"), picker("data.age", "Common.Age", "Age")),
        group(area("data.motivation", 2), title="Character.Motivation"),
        group(area("data.trauma", 2), title="Character.Trauma"),
        group(area("data.darkSecret", 2), title="Character.DarkSecret"),
        {"title": "Character.Relationships", "type": "list", "attribute": "data.relationships",
         "custom": {"itemDetail": "{{text}}"}, "form": {"title": "Character.Relationship", "partial": "relationship"}},
        group(text("data.memento", "Character.Memento"), toggle("data.mementoUsed", "Character.MementoUsed")),
        group(text("data.advantage", "Character.Advantage"), picker("data.advantageSkill", "Character.AdvantageSkill", "Skill"),
              toggle("data.advantageUsed", "Character.AdvantageUsed")),
        group(number("data.resources", "Common.Resources"), number("data.capitalSpent", "Character.CapitalSpent"), number("data.experience", "Character.Experience")),
        group(area("data.description", 4), title="Common.Description"),
        notes(),
    ]},
    {"title": "Character.TabAttributes", "icon": "dice", "sections": [
        attributes_group(),
        *[group(*[number(f"data.skills.{s}", f"Skill.{cap(s)}") for s in skills], title=f"Attribute.{cap(a)}") for a, skills in ATTRIBUTES.items()],
        group(toggle("data.conditions.exhausted", "Condition.Exhausted"), toggle("data.conditions.battered", "Condition.Battered"),
              toggle("data.conditions.wounded", "Condition.Wounded"), toggle("data.conditions.physicalBroken", "Condition.PhysicallyBroken"),
              title="Character.PhysicalConditions"),
        group(toggle("data.conditions.angry", "Condition.Angry"), toggle("data.conditions.frightened", "Condition.Frightened"),
              toggle("data.conditions.hopeless", "Condition.Hopeless"), toggle("data.conditions.mentalBroken", "Condition.MentallyBroken"),
              title="Character.MentalConditions"),
    ]},
    {"title": "Character.TabTalents", "icon": "star", "sections": [
        {"title": "Entity.Talent.many", "type": "list", "attribute": "data.talents", "attributeType": "Talent",
         "custom": {"map": {"bonuses": "data.bonuses"}},
         "form": {"title": "Entity.Talent", "partial": "talent-copy"}},
        {"title": "Character.InsightsAndAfflictions", "type": "list", "attribute": "data.criticalInjuries", "attributeType": "CriticalInjury",
         "custom": {"map": {"kind": "data.kind", "roll": "data.roll", "deadly": "data.deadly", "timeLimit": "data.timeLimit", "effect": "data.effect"},
                    "itemDetail": "{{effect.type|map: 'InjuryEffect'}} {{effect.name}}"},
         "form": {"title": "Entity.CriticalInjury", "partial": "injury-copy"}},
        *magic_fields,
    ]},
    {"title": "Character.TabGear", "icon": "bag", "sections": [
        weapon_list,
        group({"title": "Entity.Armor", "type": "form", "attribute": "data.armor", "attributeType": "Armor",
         "text": "{{data.armor.name}}{% if data.armor.protection %} ({{'Common.Protection'|l}} {{data.armor.protection}}){% endif %}",
         "custom": {"map": {"protection": "data.protection", "agilityPenalty": "data.agilityPenalty"}},
         "form": {"title": "Entity.Armor", "sections": [
             group(name_field()),
             group(number("protection", "Common.Protection"), number("agilityPenalty", "Armor.AgilityPenalty")),
             reference_group("Armor"),
         ]}}, title="Entity.Armor"),
        {"title": "Character.PersonalGear", "type": "list", "attribute": "data.personalGear", "attributeType": "Item",
         "custom": {"map": {"bonus": "data.bonus", "skills": "data.skills", "effect": "data.effect"}, "itemDetail": "{{bonus|signed}} {{effect}}"},
         "form": {"title": "Entity.Item", "partial": "item-copy"}},
        {"title": "Character.TemporaryGear", "type": "list", "attribute": "data.temporaryGear", "attributeType": "Item",
         "custom": {"map": {"bonus": "data.bonus", "skills": "data.skills", "effect": "data.effect"}, "itemDetail": "{{bonus|signed}} {{effect}}"},
         "form": {"title": "Entity.Item", "partial": "item-copy"}},
    ]},
]})

# ---------------------------------------------------------------- headquarters

write("headquarters.json", {"sections": [
    group(text("data.building", "Headquarters.Building"), text("data.location", "Common.Location"),
          number("data.developmentPoints", "Upgrade.DevelopmentPoints")),
    description(),
    {"title": "Entity.Upgrade.many", "type": "list", "attribute": "data.upgrades", "attributeType": "Upgrade",
     "custom": {"map": {"category": "data.category", "function": "data.function", "asset": "data.asset"},
                "itemDetail": "{{category|map: 'UpgradeCategory'}}{% if used %} · ✓{% endif %}"},
     "form": {"title": "Entity.Upgrade", "partial": "upgrade-copy"}},
    group(area("data.history", 8), title="Headquarters.History"),
    notes(),
]})

# ---------------------------------------------------------------- archetype

def string_list(attribute, title):
    # a set of strings is edited as tags; a list section would store objects
    return group(tags(attribute, title), title=title)


write("archetype.json", {"sections": [
    description(),
    group(picker("data.keyAttribute", "Archetype.KeyAttribute", "Attribute"), picker("data.keySkill", "Archetype.KeySkill", "Skill"),
          number("data.resources.min", "Archetype.ResourcesMin"), number("data.resources.max", "Archetype.ResourcesMax")),
    group(tags("data.talents", "Entity.Talent.many", "Talent"), area("data.personalGear", 2, "Archetype.PersonalGear")),
    group(tags("data.names.first", "Archetype.FirstName"), tags("data.names.last", "Archetype.LastName"), title="Common.Name"),
    string_list("data.motivations", "Character.Motivation"),
    string_list("data.traumas", "Character.Trauma"),
    string_list("data.darkSecrets", "Character.DarkSecret"),
    string_list("data.relationships", "Character.Relationships"),
    notes(),
]})

# ---------------------------------------------------------------- small types

write("talent.json", {"sections": [
    # the archetype's name, as the picker stores it; none for a general talent
    group({"title": "Entity.Archetype", "type": "picker", "attribute": "data.archetype", "attributeType": "Archetype",
           "placeholder": "Talent.General"}),
    description(),
    bonus_list("data.bonuses"),
    notes(),
]})

write("power.json", {"sections": [
    {"title": "Common.Category", "type": "picker", "attribute": "data.category", "attributeType": "PowerCategory"},
    group(picker("data.resist", "Power.ResistedWith", "Test")),
    description(),
    notes(),
]})

write("weapon.json", {"sections": [
    {"title": "Common.Category", "type": "picker", "attribute": "data.category", "attributeType": "WeaponCategory"},
    group(number("data.damage", "Common.Damage"), range_fields("data.range"), number("data.bonus", "Common.Bonus"),
          number("data.cost", "Common.Cost"), multi("data.skills", "Common.Skills", "Skill"), toggle("data.twoHanded", "Weapon.TwoHanded")),
    description(),
    notes(),
]})

write("armor.json", {"sections": [
    group(number("data.protection", "Common.Protection"), number("data.agilityPenalty", "Armor.AgilityPenalty"), number("data.cost", "Common.Cost")),
    description(),
    notes(),
]})

write("item.json", {"sections": [
    {"title": "Common.Category", "type": "picker", "attribute": "data.category", "attributeType": "ItemCategory"},
    group(number("data.bonus", "Common.Bonus"), number("data.cost", "Common.Cost"), multi("data.skills", "Common.Skills", "Skill"),
          text("data.effect", "Common.Effect")),
    group(area("data.risk", 3), title="Item.Risk", visibleIf="data.category == 'magicItem'"),
    group(number("data.doses", "Item.Doses"), number("data.toxicity", "Item.Toxicity"), title="Item.Poison"),
    description(),
    notes(),
]})

write("critical-injury.json", {"sections": [
    {"title": "Common.Type", "type": "picker", "attribute": "data.kind", "attributeType": "InjuryKind"},
    group(number("data.roll", "Injury.Roll"), toggle("data.deadly", "Injury.FatalOrChronic"), text("data.timeLimit", "Injury.TimeLimit")),
    group(picker("data.effect.type", "Injury.Effect", "InjuryEffect"), text("data.effect.name", "Common.Name"),
          {"title": "Common.Bonus", "type": "form", "attribute": "data.effect.bonus",
           "text": "{{data.effect.bonus.test|map: 'Test'}} {{data.effect.bonus.value|signed}}",
           "form": {"title": "Common.Bonus", "partial": "skill-bonus"}},
          title="Injury.Effect"),
    description(),
    notes(),
]})

write("upgrade.json", {"sections": [
    {"title": "Common.Category", "type": "picker", "attribute": "data.category", "attributeType": "UpgradeCategory"},
    group(text("data.prerequisite", "Upgrade.Prerequisite"), number("data.cost", "Upgrade.DevelopmentPoints"),
          number("data.maxRank", "Upgrade.MaxRank", placeholder="1"), toggle("data.perCharacter", "Upgrade.PerCharacterToggle")),
    description(),
    group(area("data.function", 4), title="Upgrade.Function"),
    group(area("data.asset", 4), title="Upgrade.Asset"),
    group(area("data.discovery", 4), title="Upgrade.Discovery", visibleIf="data.category == 'discoveredFacility'"),
    bonus_list("data.bonuses"),
    notes(),
]})

# the system settings: language and the combat tracker, as in Dragonbane
write("settings.json", {"title": "Settings", "sections": [
    group({"type": "picker", "title": "Common.Language", "placeholder": "Common.Default", "attribute": "language", "attributeType": "SystemLanguage"},
          title="Locale"),
    group({"type": "picker", "title": "Auto-Draw Initiative", "placeholder": "None", "defaultValue": "hostileAndNeutral",
           "attribute": "combat.initiative.autoRoll", "attributeType": "InitiativeRollType"},
          {"type": "picker", "title": "Group Initiative By", "placeholder": "None", "attribute": "combat.initiative.group", "attributeType": "InitiativeGroupType"},
          title="Combat Tracker"),
]})

print("forms written:", sorted(str(p.relative_to(FORMS)) for p in FORMS.rglob("*.json")))
