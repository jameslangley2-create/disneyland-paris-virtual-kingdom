-- Enable short, filtered zone chat. Only the validator changes; sender
-- identity, zone, freshness, serialization, rate limits and retention remain
-- authoritative in PostgreSQL. This is conservative basic filtering, not a
-- complete moderation or child-safety system.
create or replace function public.vk_social_chat(p_text text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); zone_name text;
 clean text; lowered text; folded text; compact text; digits text;
begin
 select z.zone into zone_name from vk_private.social_presence z where z.user_id=u and z.updated_at>t-interval '18 seconds';
 if not found then return jsonb_build_object('status','unavailable');end if;
 if p_text is null or char_length(p_text)>64 or octet_length(p_text)>256 then return jsonb_build_object('status','invalid');end if;
 -- Reject controls before normalization; NFKC catches fullwidth and common
 -- compatibility glyphs. Explicit ASCII input after normalization prevents
 -- invisible/control/unsupported-script spoofing. Do not strip these silently.
 if p_text ~ '[[:cntrl:]]' then return jsonb_build_object('status','unsupported_text');end if;
 clean:=normalize(p_text,NFKC);
 -- Common smart apostrophes and dashes from mobile keyboards are safe.
 clean:=replace(replace(replace(replace(clean,chr(8216),chr(39)),chr(8217),chr(39)),chr(8211),'-'),chr(8212),'-');
 clean:=btrim(regexp_replace(clean,' +',' ','g'));
 if char_length(clean) not between 1 and 64 then return jsonb_build_object('status','invalid');end if;
 if (clean collate "C") !~ '^[ -~]+$' then return jsonb_build_object('status','unsupported_text');end if;
 lowered:=lower(clean collate "C");
 -- Block common contact and link patterns before allowing punctuation.
 if position('@' in clean)>0 or lowered ~ '(https?[: /]|www[. ]|[a-z0-9][.][a-z]{2,}|[a-z0-9] *[.] *(com|net|org|io|gg|uk)([^a-z]|$))' then return jsonb_build_object('status','private_information');end if;
 if (clean collate "C") !~ '^[A-Za-z0-9 .,!?'':;()/\-]+$' then return jsonb_build_object('status','unsupported_text');end if;
 digits:=regexp_replace(clean,'[^0-9]','','g');
 if char_length(digits)>=6 or lowered ~ '(^|[^a-z])(zero|one|two|three|four|five|six|seven|eight|nine)([^a-z]+(zero|one|two|three|four|five|six|seven|eight|nine)){5,}([^a-z]|$)' or lowered ~ '(^|[^a-z0-9])[a-z]{1,2}[0-9][a-z0-9]?[ ]+[0-9][a-z]{2}([^a-z0-9]|$)' or lowered ~ '(^|[^0-9])[0-9]{1,5} +[a-z]+( +[a-z]+){0,3} +(road|street|avenue|lane|drive|close)([^a-z]|$)' then return jsonb_build_object('status','private_information');end if;
 -- Reject common age disclosures, while allowing game scores such as 'I got 9 points'.
 if lowered ~ '(^|[^a-z])(i am|i''m|im) +([0-9]{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)([ ]+(years? +old|yrs? +old))? *([.!?]|$)' then return jsonb_build_object('status','private_information');end if;
 folded:=translate(lowered,'0134578269','oieastbzgg');
 compact:=regexp_replace(folded,'[^a-z]','','g');
 -- Conservative personal-data and contact requests, including commonly
 -- spaced/punctuated/leet spellings. Game player codes remain shareable only
 -- through the dedicated friend interface, never free-text chat.
 if compact ~ '(http|www|discord|snapchat|instagram|whatsapp|telegram|tiktok|facebook|skype|emailaddress|myemail|youremail|gmail|hotmail|outlookcom|dotcom|dotnet|dotorg|dotuk|dotgg|myphone|yourphone|phonenumber|mynumber|yournumber|myaddress|youraddress|homeaddress|mypostcode|yourpostcode|postalcode|zipcode|myrealname|yourrealname|myfullname|yourfullname|mynameis|iamcalled|whatisyourname|whatsyourname|tellmeyourname|whatyourname|wheredoyoulive|whereyoulive|iliveat|ilivein|myage|yourage|whatageareyou|howoldareyou|howoldareu|howoldru|howoldareya|whatsurage|whatyourage|tellyourage|whatschool|myschool|yourschool|schoolat|schoolis|schooldoyougoto|meetmeoutside|meetupoutside|meetmeirl|inreallife|talkoutside|offplatform|contactme|textme|callmeat|addmeon|sendmeyour|dmmeon|messagemeon|sendmeapicofyourself|sendmepicofyourself|sendmeaphotoofyourself|sendmeapictureofyourself|sendapictureofyourself|showmeyourface|showmeyourbody|photoofyourself|pictureofyourself)' then return jsonb_build_object('status','private_information');end if;
 -- Basic denylist, including common punctuation/spacing/leet obfuscations.
 -- Never claim complete protection from abuse or personal-data disclosure.
 if compact ~ '(fuck|fuk|fck|fvck|shit|shyt|bitch|btch|cunt|whore|slut|nigger|nigga|faggot|fagot|retard|dickhead|motherf|killyourself|kys|killyou|rapist|pedophile|paedophile|sexchat|sendnude|nudes|porn|suicide)' or compact in ('rape','cock') or folded ~ '(^|[^a-z])(asshole|bastard|dick|twat|wank|piss|arsehole|idiot|moron|rape|cock)([^a-z]|$)' then return jsonb_build_object('status','blocked_text');end if;
 if exists(select 1 from vk_private.social_messages where sender=u and created_at>t-interval '2 seconds')
 or (select count(*) from vk_private.social_messages where sender=u and created_at>t-interval '1 minute')>=12 then
 return jsonb_build_object('status','rate_limited');end if;
 insert into vk_private.social_messages(sender,zone,text,created_at) values(u,zone_name,clean,t);
 -- Same five-minute display window and private 24-hour storage limit.
 delete from vk_private.social_messages where sender=u and created_at<t-interval '5 minutes';
 delete from vk_private.social_messages where created_at<t-interval '24 hours';
 return jsonb_build_object('status','sent');
end; $$;
revoke all on function public.vk_social_chat(text) from public,anon;
grant execute on function public.vk_social_chat(text) to authenticated;
