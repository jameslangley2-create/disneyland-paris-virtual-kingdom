-- Reprice future purchases of the existing Sorcerer Apprentice hat. Preserve
-- all ownership, style identifiers, account balances and previously saved
-- looks; the existing wardrobe renderer presents the refreshed garments.
update vk_private.clothing_catalog
set price=500
where id='sir-mickeys-sorcerer-hat' and slot='hat' and style='fantasy pointed hat';
-- These existing, already-allowed swatches represent the new red/black art.
update vk_private.clothing_catalog set color='#b02132'
where id='sir-mickeys-sorcerer-tunic' and slot='outfitStyle' and style='fantasy sorcerer tunic';
update vk_private.clothing_catalog set color='#303b4a'
where id='sir-mickeys-sorcerer-trousers' and slot='bottoms' and style='fantasy indigo trousers';
