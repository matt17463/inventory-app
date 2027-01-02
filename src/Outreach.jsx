import { examples, exampleUrl, guideFor, shop } from './lib/storefront.mjs';
import { useState, useEffect } from "react";
import { saveGrowthRecord } from "./lib/marketingApi";
const sheets = [
  [
    "\ud83c\udfeb",
    "Elementary schools and PTOs",
    "school",
    "PTO president, fundraising chair or school secretary",
    "Who collects sizes and payments when you run a spirit wear sale?",
    "Families can order youth and adult sizes directly from a school store. Volunteers can spend less time sorting forms and money.",
    "Offer mascot tees, family hoodies and staff quarter-zips in several designs.",
    "Suggest field day shirts, fun run water bottles or fifth-grade keepsakes.",
    "Ask about teacher gifts, auction items and school fundraising.",
    "What happens when a student joins after the sale closes?",
    "Would it help to see a store with a few designs in school colors?",
  ],
  [
    "\ud83c\udf92",
    "Middle schools",
    "school",
    "ASB adviser, activities coordinator or athletic director",
    "How do smaller clubs get gear when only a few students want it?",
    "Many products work in small quantities. A club can start with one design and offer reorders.",
    "Group school hoodies, PE shirts and staff polos in a school store.",
    "Offer shirts for robotics, drama, band, choir or leadership groups.",
    "Consider eighth-grade promotion shirts, awards and personalized bottles.",
    "Which clubs have trouble meeting minimums?",
    "Who approves club designs and ASB fundraising?",
  ],
  [
    "\ud83c\udf93",
    "High schools and athletics",
    "school",
    "Athletic director, booster president, coach or activities adviser",
    "Do teams and clubs arrange their own gear or work through the school?",
    "We can work with one program or organize a school store with separate team and club choices.",
    "Offer practice shirts, warmups, coach polos and fan gear with player numbers.",
    "Ask about senior night gifts, banquet plaques and playoff apparel.",
    "Include band, theater, graduation committees, staff and alumni.",
    "Which program needs help with small orders or late additions?",
    "Is there a booster fundraiser or recognition event coming up?",
  ],
  [
    "\u26be",
    "Little League baseball",
    "team",
    "League president, fundraising chair or team parent coordinator",
    "Can families buy gear for their own team after registration closes?",
    "A league store can give families team choices without volunteers buying stock for a merchandise table.",
    "Suggest raglan tees, patch hats, player-number hoodies and car decals.",
    "Offer bag tags, dugout banners and coach or sponsor gifts.",
    "Ask about opening day, All-Stars, tournaments and closing ceremonies.",
    "How do you handle late registrations and replacements?",
    "Would league fundraising or a team travel fundraiser be more useful?",
  ],
  [
    "\u26bd",
    "Youth soccer",
    "club",
    "Club director, team manager or fundraising coordinator",
    "What do families ask for that your uniform supplier doesn\u2019t cover?",
    "We can start with fan gear, travel items or coach gifts within your supplier agreement.",
    "Offer training tops, warmups, team travel hoodies and coach quarter-zips.",
    "Suggest personalized bottles, bag tags, beanies and vehicle magnets.",
    "Discuss camp shirts, tournament fundraising and referee appreciation.",
    "Which products can teams source independently?",
    "Is a team raising money for travel or planning a banquet?",
  ],
  [
    "\ud83c\udfc0",
    "Youth basketball",
    "team",
    "Program director, board member or coach",
    "How do families order a shirt with their player\u2019s number?",
    "A family can order personalized gear directly. Coaches can arrange a separate group order for practice gear.",
    "Offer shooting shirts, warmups, hoodies and coaches\u2019 apparel.",
    "Suggest gym bag tags, bottles, decals and tournament banners.",
    "Explore clinic shirts, championship gear and end-of-season gifts.",
    "When do rosters settle and how do you handle late additions?",
    "Would fan gear sales help with program expenses?",
  ],
  [
    "\u26ea",
    "Churches and ministries",
    "nonprofit",
    "Church administrator, ministry leader or volunteer coordinator",
    "Which upcoming event has the most volunteers to organize?",
    "Matching shirts or badges help guests find the right person. Each ministry can order for its own group.",
    "Offer welcome team polos, children\u2019s ministry badges and outreach shirts.",
    "Suggest youth hoodies, VBS shirts, retreat tumblers and camp gear.",
    "Explore mission trip fundraising, welcome gifts and engraved volunteer awards.",
    "Do ministries order separately or through the church office?",
    "Would a one-time group order or a congregation store work better?",
  ],
  [
    "\ud83e\udd1d",
    "Professional associations",
    "other",
    "Local president, membership lead or conference organizer",
    "How do members or local chapters order branded items today?",
    "Members could order directly, while a chapter could place one group order for a conference.",
    "Offer chapter shirts, campaign apparel, polos and quarter-zips.",
    "Suggest conference totes, name badges, tumblers and new member kits.",
    "Explore leadership plaques, retirement gifts and educator appreciation.",
    "Do you require union-made items, union printing or approved vendors?",
    "Who approves logo use and local chapter designs?",
  ],
  ["🏁","Car show organizers","other","show chair, registration lead or awards coordinator","What goes in each registration bag, and when do you choose suppliers?","One event design can tie the dash plaque, volunteer shirts and awards together.","Show a 3 × 2 inch metal dash plaque.","Offer a sponsor award with interchangeable category text.","Suggest volunteer shirts by role or a preorder event tee.","How many entrants get plaques, and how many classes and places need awards?","When are sponsors final and who signs off on proofs?"],
  ["🔧","Performance shops","business","owner, service manager or build coordinator","When someone picks up a finished build, what do they take home to remember it?","A numbered keepsake can carry the shop name and a detail unique to each build.","Show a black metal display plaque with a matching key tag.","Offer a short run of contour-cut logo decals for delivery bags.","Ask about crew shirts and retail patch hats.","How many builds leave each month, and who verifies the specifications?","Would you use this as a delivery gift or sell it at the counter?"],
  ["🚘","Car clubs","club","president, membership chair or merchandise lead","Who takes care of sizes, payments and late orders when members want club gear?","Members can order individually through a club store, or the board can buy welcome kits in one order.","Bring a club decal and a matching patch hat.","Suggest a tee and hoodie for a small member store.","Offer a membership coin or anniversary kit.","When does the board meet, and who approves the logo?","Would members pay individually or would the club buy a batch?"],
];
const library = [
  "Primary selling points\n\n• School spirit wear programs designed around school colors and mascots.\n• Dedicated online school stores.\n• Fundraising opportunities for PTOs and PTAs.\n• Youth and adult sizing so the entire family can participate.\n• Affordable entry-level apparel alongside premium options.\n• Multiple design choices for the same school.\n• Year-round ordering opportunities for newly enrolled students.\n• Reduced administrative workload for PTO volunteers and school staff.\n• Ability to accommodate individual orders without organizing another school-wide campaign.\n• Separate merchandise options for teachers and staff.\n\nProducts to mention\n\n• T-shirts\n• Hoodies and sweatshirts\n• Long-sleeve shirts\n• Staff polos and quarter-zips\n• Hats and beanies\n• Water bottles and tumblers\n• Stickers and decals\n• Backpack tags\n• Magnets\n• Staff appreciation gifts\n• Personalized engraved products\n\nSpecial events and additional opportunities\n\n• Back-to-school merchandise\n• Kindergarten welcome items\n• Fifth-grade graduation shirts\n• Field day shirts\n• Class-specific apparel\n• School fun runs\n• Reading challenges\n• School carnivals\n• Teacher appreciation week\n• Volunteer appreciation gifts\n• School auction merchandise\n• Holiday fundraising campaigns\n• Student recognition awards\n\nQuestions Diana can ask\n\n• Do you currently have a school spirit wear program?\n• Is your merchandise available throughout the year or only during specific ordering windows?\n• Does your PTO receive any fundraising revenue from merchandise sales?\n• Who currently manages ordering, payments and distribution?\n• Can families order individual replacement items?\n• Do you have any upcoming school events that require custom merchandise?\n• Would you be interested in seeing what a dedicated online school store could look like?\n\nSuggested conversation starter\n\nWe work with schools and PTOs to provide custom spirit wear and fundraising opportunities through dedicated online stores. Families can order directly, which can take a lot of the administrative work off volunteers. We also accommodate individual orders throughout the year. Would that be something your school might be interested in exploring?\n\nBest contact: PTO president, fundraising coordinator, spirit wear coordinator, school secretary or principal.",
  "Primary selling points\n\n• School-wide spirit wear programs.\n• Merchandise specifically designed for individual sports, clubs and extracurricular activities.\n• Designs that appeal to older students.\n• Dedicated online stores with multiple merchandise categories.\n• Fundraising opportunities for ASB, clubs and athletic programs.\n• Individual purchasing options for students and families.\n• Staff apparel and professional branded clothing.\n• Small-quantity orders for activities that don't have enough participants to meet traditional supplier minimums.\n\nProducts and programs to mention\n\n• School hoodies and sweatshirts\n• Athletic performance shirts\n• PE apparel\n• Team warmups\n• School-branded hats\n• Staff polos and quarter-zips\n• Personalized water bottles\n• School stickers and decals\n• Eighth-grade promotion apparel\n• Student leadership merchandise\n• Club-specific merchandise\n• Academic and athletic recognition gifts\n\nAdditional opportunities\n\n• Band and choir\n• Robotics and STEM clubs\n• Drama productions\n• Student leadership\n• Wrestling and other school sports\n• School dances and special events\n• Eighth-grade celebrations\n• Staff development events\n\nQuestions Diana can ask\n\n• Does the school have a centralized spirit wear provider?\n• Do individual sports and clubs arrange their own merchandise?\n• Are smaller clubs having difficulty meeting minimum order requirements?\n• Would a single online store with separate options for different programs be helpful?\n• Are there opportunities to support ASB or individual club fundraising?\n\nBest contact: ASB adviser, athletic director, activities coordinator, principal or individual program advisers.",
  "Primary selling points\n\n• Comprehensive school and athletic merchandise programs.\n• Dedicated merchandise options for individual sports and activities.\n• Booster club fundraising.\n• Fan apparel for students, parents, alumni and community supporters.\n• Personalized player and family merchandise.\n• Small-batch orders for individual teams and programs.\n• Late-season additions and replacement apparel.\n• Senior recognition and graduation merchandise.\n• Coach and staff apparel.\n• End-of-season recognition packages.\n\nAthletic merchandise\n\n• Team practice shirts\n• Performance apparel\n• Warmup apparel\n• Team hoodies\n• Coaches' polos and quarter-zips\n• Parent and supporter apparel\n• Personalized player-number shirts\n• Senior night merchandise\n• Championship and playoff apparel\n• Team-branded hats and patches\n• Car decals and magnets\n• Personalized equipment and bag tags\n\nNonathletic opportunities\n\n• Band and orchestra\n• Choir\n• Drama productions\n• Cheer and dance\n• Robotics\n• DECA and other student organizations\n• Graduation committees\n• Senior classes\n• Alumni associations\n• Staff and department apparel\n• Career and technical education programs\n\nRecognition and gifts\n\n• Personalized coach appreciation gifts\n• Senior athlete gifts\n• Engraved awards\n• Team banquet gifts\n• Personalized tumblers\n• Sponsor appreciation gifts\n• Commemorative plaques\n\nQuestions Diana can ask\n\n• Does each athletic program select its own merchandise provider?\n• Do you have an existing school-wide online merchandise store?\n• Are booster clubs currently using apparel as a fundraising opportunity?\n• How are late additions and individual replacement orders handled?\n• Do you have a consistent provider for senior night and end-of-season gifts?\n• Are there smaller sports or activities that have difficulty obtaining custom apparel?\n\nSuggested conversation starter\n\nWe can support an entire school or work directly with individual teams, clubs and booster organizations. We offer online merchandise stores, fundraising opportunities, personalized fan apparel and end-of-season recognition products. We're also able to accommodate smaller programs and individual reorders.\n\nBest contact: Athletic director, activities director, booster club president, ASB adviser, head coaches and program coordinators.",
  "Primary selling points\n\n• League-wide fan gear and merchandise stores.\n• Individual team merchandise within a larger league program.\n• Fundraising through apparel and merchandise sales.\n• Personalized player and family apparel.\n• Coaching staff apparel.\n• Late registrations and replacement orders.\n• All-Star and tournament merchandise.\n• Volunteer and sponsor recognition.\n• Merchandise options beyond traditional uniforms.\n\nProducts to mention\n\n• League-branded T-shirts and hoodies\n• Team-specific apparel\n• Baseball-style raglan shirts\n• Performance shirts\n• Coaches' polos\n• Custom patch hats\n• Baseball mom and dad apparel\n• Personalized shirts with player names and numbers\n• Equipment bag tags\n• Personalized water bottles\n• Vehicle decals\n• Team magnets\n• Sponsor banners\n• Dugout and team signage\n\nSeasonal opportunities\n\n• Registration merchandise\n• Opening day\n• Team picture day\n• Mother's Day and Father's Day baseball merchandise\n• All-Star tournaments\n• District tournaments\n• Championship apparel\n• Closing ceremonies\n• Coach appreciation gifts\n• Sponsor recognition\n• End-of-season team gifts\n\nUnique selling opportunities\n\n• Parents can order merchandise supporting their child's individual team.\n• Families with multiple children can purchase personalized products.\n• Coaches can obtain additional apparel without coordinating another team order.\n• The league can offer merchandise without operating its own inventory-based merchandise booth.\n• Individual teams can use merchandise sales to help support tournament and travel expenses.\n\nQuestions Diana can ask\n\n• Do you currently have a league-wide online merchandise store?\n• Can families purchase team-specific fan apparel?\n• Does the league generate fundraising revenue from merchandise?\n• Who currently handles All-Star and tournament apparel?\n• How are late registrations and replacement items accommodated?\n• Do you provide gifts for coaches, board members or sponsors?\n\nBest contact: League president, fundraising director, merchandise coordinator, sponsorship director or team parent coordinator.",
  "Primary selling points\n\n• Club-wide spirit wear and fan merchandise.\n• Recreational and competitive team merchandise options.\n• Individual team fundraising.\n• Tournament and travel apparel.\n• Personalized player and family merchandise.\n• Coaches' apparel.\n• Seasonal programs that can be reused each year.\n• Small-quantity reorders and late-player additions.\n• Coach and volunteer recognition packages.\n\nProducts to mention\n\n• Training shirts\n• Performance apparel\n• Warmup tops\n• Hoodies and sweatshirts\n• Coaches' polos and quarter-zips\n• Soccer parent apparel\n• Personalized player-number merchandise\n• Team travel apparel\n• Custom patch hats and beanies\n• Equipment bag tags\n• Personalized water bottles\n• Vehicle decals and magnets\n• Team banners\n\nAdditional opportunities\n\n• Tournament fundraising\n• Team travel fundraising\n• Invitational tournament merchandise\n• Soccer camps and clinics\n• Referee appreciation\n• Volunteer appreciation\n• End-of-season awards\n• Coach recognition packages\n• Championship apparel\n• Senior player recognition\n\nQuestions Diana can ask\n\n• Does the club currently have a dedicated online fan gear store?\n• Does your uniform provider also handle spirit wear and family merchandise?\n• Can individual teams organize their own merchandise fundraising?\n• Do you have a consistent provider for tournament apparel?\n• How are coaches and volunteers recognized at the end of the season?\n\nImportant distinction\n\nEven if the club already has an exclusive uniform supplier, there may still be opportunities to provide:\n\n• Fan gear\n• Parent apparel\n• Recognition gifts\n• Tournament merchandise\n• Fundraising products\n• Personalized accessories\n\nAny existing supplier agreements would need to be respected.\n\nBest contact: Club president, director of operations, fundraising coordinator, board members or team managers.",
  "Primary selling points\n\n• Association-wide merchandise programs.\n• Individual team apparel.\n• Personalized player and supporter merchandise.\n• Fundraising opportunities.\n• Practice and warmup apparel.\n• Tournament merchandise.\n• End-of-season gifts and recognition.\n• Small orders and replacement items.\n\nProducts to mention\n\n• Performance shooting shirts\n• Practice shirts\n• Warmup apparel\n• Team hoodies\n• Basketball parent apparel\n• Personalized shirts with player numbers\n• Coaches' apparel\n• Team-branded water bottles\n• Gym bag tags\n• Stickers and vehicle decals\n• Tournament banners\n• Coach appreciation gifts\n\nAdditional opportunities\n\n• Registration campaigns\n• Basketball camps\n• Skills clinics\n• Tournament merchandise\n• Championship apparel\n• Team banquet gifts\n• Volunteer recognition\n\nQuestions Diana can ask\n\n• Does SKYAA currently offer fan apparel to families?\n• Are parents able to purchase personalized merchandise supporting their player?\n• Is there an opportunity for merchandise sales to help offset program costs?\n• Who coordinates tournament and championship apparel?\n• Would coaches benefit from a consistent source for team merchandise?\n\nBest contact: Basketball program director, association president, board members or fundraising coordinator.",
  "Primary selling points\n\n• Church-branded merchandise and apparel.\n• Dedicated online merchandise stores.\n• Ministry-specific apparel.\n• Volunteer identification and recognition.\n• Fundraising opportunities for missions and youth programs.\n• Small-group and special-event merchandise.\n• Consistent branding across ministries.\n• Personalized gifts and engraved products.\n• Flexible ordering for growing congregations and volunteer teams.\n\nMinistry-specific opportunities\n\nMinistry or program\nProducts and opportunities\n\nChildren's ministry\nVolunteer shirts, children's apparel, identification badges\n\nYouth ministry\nHoodies, camp shirts, retreat merchandise\n\nWorship team\nBranded apparel and personalized accessories\n\nWelcome team\nPolos, shirts, name badges\n\nSecurity team\nIdentification apparel and badges\n\nOutreach ministry\nCommunity service shirts and event signage\n\nMission teams\nTrip shirts, fundraising merchandise and travel accessories\n\nMen's and women's ministries\nRetreat apparel, tumblers and personalized gifts\n\nSmall groups\nCustom shirts and group merchandise\n\nChurch staff\nProfessional polos, quarter-zips and outerwear\n\nSpecial events\n\n• Vacation Bible School\n• Summer camps\n• Youth retreats\n• Mission trips\n• Baptisms\n• Easter and Christmas programs\n• Church anniversaries\n• Community outreach events\n• Marriage retreats\n• Volunteer appreciation events\n• Pastor appreciation\n• Conferences\n\nAdditional products\n\n• Engraved tumblers\n• Personalized drinkware\n• Custom hats\n• Stickers and decals\n• Name badges\n• Welcome gifts\n• Engraved plaques\n• Branded signs\n• Volunteer appreciation gifts\n• Custom bookmarks and keepsakes\n\nQuestions Diana can ask\n\n• Does the church currently offer branded merchandise to its congregation?\n• Do individual ministries arrange their own apparel orders?\n• Are you planning any upcoming retreats, camps or mission trips?\n• Would an online merchandise store help support ministry fundraising?\n• Do you have an existing supplier for volunteer apparel and name badges?\n• How do you currently recognize volunteers and ministry leaders?\n\nSuggested conversation starter\n\nWe offer custom apparel and merchandise for churches, individual ministries and special events. We can help with everything from volunteer shirts and youth camp merchandise to mission-trip fundraising and personalized appreciation gifts. We can also provide an online store for congregation members to order directly.\n\nBest contact: Executive pastor, church administrator, communications director, youth pastor, children's ministry director or volunteer coordinator.",
  "Assuming WEA refers to the Washington Education Association or one of its local affiliates.\n\nPrimary selling points\n\n• Association-branded apparel.\n• Member merchandise programs.\n• Dedicated online stores.\n• Individual member ordering.\n• Local chapter customization.\n• Conference and training merchandise.\n• Member recognition and appreciation.\n• Small-quantity orders for individual chapters and committees.\n• Consistent branding across multiple locations.\n\nProducts to mention\n\n• Association T-shirts\n• Solidarity and campaign apparel\n• Hoodies and sweatshirts\n• Professional polos\n• Quarter-zips\n• Custom patch hats\n• Tote bags\n• Personalized tumblers\n• Stickers and decals\n• Name badges\n• Conference merchandise\n• Recognition plaques\n• Retirement gifts\n\nAdditional opportunities\n\n• New member welcome packages\n• Annual conferences\n• Professional development events\n• Membership recruitment campaigns\n• Leadership recognition\n• Teacher appreciation\n• Retirement recognition\n• Local association events\n• Legislative advocacy events\n\nQuestions Diana can ask\n\n• Does the association have an existing merchandise program?\n• Can individual members purchase branded apparel directly?\n• Do local chapters have the ability to order customized merchandise?\n• Who coordinates conference and event merchandise?\n• Are there specific purchasing or union-production requirements for vendors?\n\nBest contact: Local association president, executive director, membership coordinator, communications director or event coordinator.\n\nImportant: Some labor organizations have union-made or union-printed purchasing requirements. Diana should identify those requirements before suggesting that we can fulfill an order.",
  "1   Find the right contact\nLook up five upcoming shows on club calendars. Check the organizer’s event page for registration perks, the planning contact and bid dates. Start before supplier selection.\n\n2   Introduce yourself\n“Hi, I’m Diana with [approved business name]. Could I speak with the show committee? What goes in each registration bag, and when do you choose suppliers?”\n\nTalking points\nOne event design can tie the dash plaque, volunteer shirts and awards together.\n• Show a 3 × 2 inch metal dash plaque.\n• Offer a sponsor award with interchangeable category text.\n• Suggest volunteer shirts by role or a preorder event tee.\n\n3   Ask and listen\n• How many entrants get plaques, and how many classes and places need awards?\n• When are sponsors final and who signs off on proofs?\n• Could I bring a dash plaque and one award sample to your next planning meeting?\n\nFrequently asked questions\nWe have a trophy supplier.\nCould we help with just the registration plaques or a sponsor thank-you?\n\nWhat if attendance changes?\nWe can quote the guaranteed registration count and a separate extra batch. Matt will check the last date for changes.\n\nCan sponsors appear on everything?\nSend approved files and placement rules. We’ll proof the smallest item first so you can check legibility.\n\n4   Email draft for review\nSubject — the registration bag for [show]\nHi [name], I’m Diana with [approved business name]. Would a sample plaque for the first registered cars help with your committee meeting? Would [day] or [day] work for a quick conversation?\nDiana · [contact details]\n\n5   Save the next step\nChoose Add client and notes. Record the event date, pickup date, guaranteed count, award list and sponsor deadline. Confirm preferred contact and set an owner and date. Send interested leads to Matt for a quote or store review. Confirm artwork rights, costs, minimums and timing before making commitments.\n\nFollow up\nIf welcome, check back after three business days. “Would it help to see a sample before [milestone]?” After a week, ask whether to revisit next season, then pause. Respect opt-outs immediately.",
  "1   Find the right contact\nFind five local tuners or restoration shops with recent public build posts. Note one specific detail. Call the front desk for a quiet appointment before visiting.\n\n2   Introduce yourself\n“Hi, I’m Diana with [approved business name]. Could I speak with the service manager? When someone picks up a finished build, what do they take home to remember it?”\n\nTalking points\nA numbered keepsake can carry the shop name and a detail unique to each build.\n• Show a black metal display plaque with a matching key tag.\n• Offer a short run of contour-cut logo decals for delivery bags.\n• Ask about crew shirts and retail patch hats.\n\n3   Ask and listen\n• How many builds leave each month, and who verifies the specifications?\n• Would you use this as a delivery gift or sell it at the counter?\n• Could we try one display plaque for your next delivery and review it together?\n\nFrequently asked questions\nEvery build is different.\nKeep the shop artwork fixed. Change only the approved build number and specs on each proof.\n\nCan this go under the hood?\nThis sample is for display. We need to validate the material, attachment and environment before offering an installed version.\n\nWe already sell shirts.\nWould a matching key tag add something to your handoff without stocking more sizes?\n\n4   Email draft for review\nSubject — a keepsake for [shop] deliveries\nHi [name], I’m Diana with [approved business name]. I noticed [specific build detail]. Could I show you a numbered display plaque and matching tag for a future delivery? Would [day] or [day] work for a quick conversation?\nDiana · [contact details]\n\n5   Save the next step\nChoose Add client and notes. Record monthly deliveries, intended use, approved fields, proof contact and next pickup. Confirm preferred contact and set an owner and date. Send interested leads to Matt for a quote or store review. Confirm artwork rights, costs, minimums and timing before making commitments.\n\nFollow up\nIf welcome, check back after three business days. “Would it help to see a sample before [milestone]?” After a week, ask whether to revisit next season, then pause. Respect opt-outs immediately.",
  "1   Find the right contact\nFind five active clubs on cruise calendars and club websites. Verify the next meeting and use the public officer contact. Ask for a short agenda slot.\n\n2   Introduce yourself\n“Hi, I’m Diana with [approved business name]. Could I speak with the membership chair? Who takes care of sizes, payments and late orders when members want club gear?”\n\nTalking points\nMembers can order individually through a club store, or the board can buy welcome kits in one order.\n• Bring a club decal and a matching patch hat.\n• Suggest a tee and hoodie for a small member store.\n• Offer a membership coin or anniversary kit.\n\n3   Ask and listen\n• When does the board meet, and who approves the logo?\n• Would members pay individually or would the club buy a batch?\n• Could I show two samples at your meeting and let members vote on the first item?\n\nFrequently asked questions\nDo we have to buy inventory?\nFor eligible store items, members can order directly. Matt will confirm minimums and fulfillment for each item.\n\nCan the club raise money?\nTell us the goal. Matt can model the costs and submit written terms for board review.\n\nCan new members order later?\nWe can discuss keeping core items available and using a separate deadline for anniversary gear.\n\n4   Email draft for review\nSubject — member gear for [club]\nHi [name], I’m Diana with [approved business name]. Could I bring a decal and hat to your next meeting so members can choose what to try first? Would [day] or [day] work for a quick conversation?\nDiana · [contact details]\n\n5   Save the next step\nChoose Add client and notes. Record member count, logo permission, payment model, pickup plan and next board date. Confirm preferred contact and set an owner and date. Send interested leads to Matt for a quote or store review. Confirm artwork rights, costs, minimums and timing before making commitments.\n\nFollow up\nIf welcome, check back after three business days. “Would it help to see a sample before [milestone]?” After a week, ask whether to revisit next season, then pause. Respect opt-outs immediately.",
  "Skilled Crafting | SoundMark Customs\n\nDiana’s primary objective is to introduce the business, identify potential needs, and establish a connection. She doesn't need to understand the production process, develop quotes, or negotiate agreements. Once someone expresses interest, she can introduce them to Matt.\n\nThese are the core selling points Diana should be familiar with, regardless of whom she is contacting.\n\n• Locally owned and operated — Based in the Port Orchard area.\n• No minimum quantities on many products — We can accommodate individual purchases as well as large organizational orders.\n• Custom online storefronts — Organizations can have their own branded online shopping experience.\n• Fundraising opportunities — Organizations can generate revenue through merchandise sales.\n• No inventory headaches — Online ordering can eliminate the need for organizations to purchase and maintain merchandise inventory.\n• Individual ordering — Parents, members and employees can purchase directly from us.\n• Easy reordering — New students, late registrations, replacement items and new employees can be accommodated.\n• Personalization — Names, numbers, positions, graduation years and other individual details.\n• Design assistance — We can help develop merchandise designs around existing logos, mascots, colors and themes.\n• More than apparel — We also offer engraved products, custom drinkware, stickers, patches, signage, recognition gifts and promotional merchandise.\n• Personal customer service — Clients work directly with the owner throughout the development and ordering process.\n• Flexible programs — We can accommodate a single event, seasonal campaign, ongoing merchandise store or organization-wide program.",
  "What is your minimum order?\nMany of our products have no minimum order requirement.\n\nCan we have our own online store?\nYes. We can develop a dedicated store around your organization's branding and merchandise needs.\n\nCan we use this as a fundraiser?\nYes. We can develop a fundraising arrangement specific to your organization.\n\nHow much money would we make?\nMatt can walk you through the fundraising options and potential returns based on the products selected.\n\nDo we have to purchase inventory?\nWe offer direct-order programs that can eliminate the need to purchase inventory in advance.\n\nCan people order individually?\nYes. Individual ordering is one of the primary benefits of our online stores.\n\nCan you use our existing logo?\nYes, provided your organization has permission to use it. We can also assist with preparing designs.\n\nCan you put names and numbers on items?\nYes, we offer several personalization options.\n\nWhat if we already have a supplier?\nWe can also help with specialty products, smaller orders, recognition gifts and projects your existing supplier may not accommodate.\n\nHow much does it cost?\nPricing depends on the product, design, quantity and customization. Matt can prepare specific options for you.\n\nHow quickly can you complete an order?\nMatt can confirm availability and production timing based on your event date and requirements.\n\nCan we see examples?\nAbsolutely. Matt can provide examples of relevant products and programs.\n\nCan you handle a large order?\nWe accommodate both large and small organizations. Matt can confirm capacity for your specific project.",
  "Once someone expresses interest, Diana should try to obtain the following information without turning the conversation into an extensive interview.\n\n• Organization name\n• Contact name and position\n• Email address\n• Phone number\n• Preferred contact method\n• Products or services of interest\n• Approximate number of participants, if known\n• Upcoming event or deadline\n• Interest in fundraising\n• Interest in an online store\n• Current supplier, if voluntarily disclosed\n• Any frustrations with their current ordering process\n• Any special purchasing requirements\n\nSuggested handoff\n\nThat sounds like something we may be able to help with. Matt owns the business and works directly with our customers to develop their programs. Would it be okay if I introduced you to him so he can discuss some options specific to your organization?",
  "Leave the following discussions to Matt:\n\n• Specific pricing\n• Fundraising percentages\n• Discounts\n• Free products or samples\n• Store setup fees or the absence of fees\n• Guaranteed delivery dates\n• Guaranteed product availability\n• Free shipping or delivery\n• Exclusive supplier agreements\n• Sponsorship commitments\n• Specific production capabilities for unfamiliar products\n• Tax exemptions and purchasing arrangements",
  "Our project records support several relevant examples:\n\n• School spirit wear program materials for Sequim High School, Greywolf Elementary and Helen Haller Elementary.\n• Custom coach recognition and appreciation products.\n• Recurring organization-specific online storefronts.\n• One-time team and business merchandise orders.\n• Personalized apparel, sublimation, UV printing, custom patches, vinyl and laser engraving.\n\nDiana should use these as examples of our capabilities without implying a current contractual relationship or endorsement.\n\nProject references: 07-Project-References.md — HISTORICAL_CONTEXT and Shared Business Reference; 07-Product-and-Event-Planning.md — Product and Event Planning Reference.\n\nThe most important thing for Diana to remember\n\nOur strongest selling points are convenience, flexibility and our ability to support an organization throughout the year.\n\nThe conversation should revolve around solving problems that organizations already experience.\n\n• Collecting order forms.\n• Collecting money.\n• Tracking sizes.\n• Meeting minimum order quantities.\n• Managing leftover inventory.\n• Handling late registrations.\n• Finding fundraising opportunities.\n• Coordinating multiple vendors.\n• Obtaining personalized merchandise.\n• Recognizing coaches, volunteers and staff.\n\nIf Diana can identify even one of those frustrations and establish that we may be able to help, she has accomplished her objective.",
  "",
];
const topics = [
  "What makes us different",
  "Frequently asked questions",
  "Handoff checklist and script",
  "What to leave to Matt",
  "Experience and client problems",
  "Outreach priorities",
];
const priorityMode = sheets.length + topics.length - 1;
const optional = {
  role: "Contact role",
  email: "Email",
  phone: "Phone",
  preference: "Preferred contact method",
  products: "Products or services",
  quantity: "Approximate participants",
  event: "Event or deadline",
  fundraising: "Fundraising interest",
  store: "Online store interest",
  supplier: "Current supplier if volunteered",
  frustration: "Ordering frustrations",
  requirements: "Special purchasing requirements",
};
const parse = (value) =>
  value
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => l.split("|").map((x) => x.trim()));
const style = `
.outreach{max-width:850px;margin:auto;padding:20px;color:#183644;background:white;border-radius:16px;font:17px/1.5 system-ui}
.outreach button,.outreach input,.outreach textarea,.outreach select{font:inherit;padding:12px;border-radius:10px;border:1px solid #92acb2;color:#183644;background:white;min-height:48px}
.outreach button{cursor:pointer;margin:4px 5px 4px 0}
.outreach button:hover{background:#e4f7f5}
.outreach button.primary{background:#06655e;color:white}
.outreach :disabled{opacity:.6}
.outreach label{display:block;font-weight:600;margin:14px 0}
.outreach input,.outreach textarea,.outreach select{display:block;width:100%;box-sizing:border-box;font-weight:400}
.outreach .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:8px}
.outreach .cards button{text-align:left;display:flex;gap:16px;align-items:center;font-weight:600}
.outreach .cards span{font-size:32px}
.outreach article{white-space:pre-wrap;overflow-wrap:anywhere;background:#eff8f6;padding:18px;margin:12px 0}
.outreach h2{font-size:24px}
.outreach summary{cursor:pointer;padding:12px 0;font-weight:bold}
.outreach .row{width:100%;text-align:left}
.outreach .row small{display:block}
.outreach article strong{color:#155955;break-after:avoid}
@media print{
body:has(.outreach) *:not(:has(.outreach)):not(.outreach,.outreach *){display:none!important}
body:has(.outreach),body *:has(.outreach),.outreach{display:block!important;overflow:visible!important;position:static!important;height:auto!important;max-height:none!important;padding:0!important;margin:0!important;width:auto!important}
.outreach>:not(.paper){display:none!important}
.outreach .paper article{background:white;color:black;font:12pt/1.4 sans-serif;padding:0}
}`;
const norm = (s) => s.trim().replace(/\s+/g, " ").toLowerCase();
export default function Outreach({ data, canWrite, advanced, reload, open }) {
  const [index, pick] = useState(null),
    [step, go] = useState(1),
    [draft, edit] = useState(null),
    [busy, lock] = useState(false),
    [error, warn] = useState(""),
    [info, set] = useState({
      org: "",
      contact: "",
      notes: "",
      owner: "Diana",
      date: "",
      action: "",
    }),
    [done, finish] = useState(null),
    [created, remember] = useState(null),
    [overrides, update] = useState({});
  const [, title, segment, who, ask, why, x, y, z, q, r] = sheets[index] || [];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, draft !== null]);
  const [mode, show] = useState(-1);
  const label =
    mode < 0 ? title : mode < sheets.length ? title + " • full guide" : topics[mode - sheets.length];
  const key = "Outreach guide • " + label;
  function change(n) {
    warn("");
    show(n);
    window.scrollTo(0, 0);
  }
  function reference(n) {
    const k = "Outreach guide • " + topics[n - sheets.length];
    return (
      (
        overrides[k] ||
        data.materials.find(
          (m) =>
            m.title === k &&
            m.kind === "other" &&
            !m.archived_at &&
            m.status !== "retired",
        )
      )?.body || library[n]
    );
  }
  const rows = parse(reference(priorityMode));
  function targets(all) {
    return rows.map(([type, name, reason], n) =>
      !all && Number(type) !== index + 1 ? null : (
        <button
          className="row"
          key={n}
          onClick={() => {
            pick(Number(type) - 1);
            set({ ...info, org: name.split(" — ")[0] });
            change(-1);
            go(2);
          }}
        >
          {n + 1}. {name}
          <small>{reason}</small>
        </button>
      ),
    );
  }
  function resources() {
    return (
      <details>
        <summary>Talking points, FAQs and handoff help</summary>
        {topics.slice(0, 5).map((t, i) => (
          <button
            key={t}
            onClick={() => {
              change(i + sheets.length);
              go(2);
            }}
          >
            {t}
          </button>
        ))}
      </details>
    );
  }
  const record =
    overrides[key] ||
    data.materials.find(
      (m) =>
        m.title === key &&
        m.kind === "other" &&
        !m.archived_at &&
        m.status !== "retired",
    );
  const body =
    record?.body ||
    (mode >= 0
      ? library[mode]
      : `Ask for the ${who}.

1   Open the conversation
“${ask}”
${why}

2   Pick one idea
• ${x}
• ${y}
• ${z}

3   Listen for a need
• ${q}
• ${r}

4   Offer an introduction
“Would you like Matt to follow up with some options? What’s the best way to reach you?”

Many products have no minimum. Discuss a group order or an online store. Leave quotes, timing, fundraising terms and supplier commitments to Matt.`);
  const match =
    created ||
    data.accounts.find((a) => norm(a.organization) === norm(info.org));
  const write = async (...args) => {
    const v = await saveGrowthRecord(...args);
    if (v.simulated) throw Error("Training mode. Nothing was saved.");
    return v;
  };
  async function run(fn) {
    if (busy) return;
    lock(true);
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }
  function field(k, label, type = "text") {
    const props = {
      required: !(k in optional),
      disabled: busy,
      value: info[k] || "",
      onChange: (e) => set({ ...info, [k]: e.target.value }),
    };
    return (
      <label>
        {label}
        {type === "notes" ? (
          <textarea rows={4} {...props} />
        ) : (
          <input
            {...props}
            type={type}
            list={k === "org" ? "organizations" : undefined}
            maxLength={200}
            readOnly={k === "org" && !!created}
          />
        )}
      </label>
    );
  }
  function save(e) {
    e.preventDefault();
    run(async () => {
      if (
        ![info.org, info.contact, info.notes, info.action].every((v) =>
          v.trim(),
        )
      )
        throw Error("Complete each field first.");
      if (match?.archived_at)
        throw Error(
          "This organization is archived. Restore it in the full workspace first.",
        );
      const a =
        match ||
        (await write("accounts", {
          organization: info.org.trim(),
          segment,
          source: "Outreach",
        }));
      remember(a);
      const o = await write("opportunities", {
        account_id: a.id,
        title: title + " inquiry",
        stage: "contacted",
        owner_name: info.owner,
        brief: [
          info.contact.trim(),
          info.notes.trim(),
          ...Object.entries(optional)
            .filter(([k]) => info[k]?.trim())
            .map(([k, l]) => l + " — " + info[k].trim()),
        ].join("\n"),
        next_action: info.action.trim(),
        next_action_date: info.date,
        source: "Outreach",
      });
      finish(o);
      go(4);
      await reload();
    });
  }
  return (
    <main className="outreach">
      <style>{style}</style>
      {step === 1 ? (
        <>
          <small>MARKETING · STEP 1 OF 3</small>
          <h1>Who are you calling?</h1>
          <p>Choose a client type to see the call sheet.</p>
          <div className="cards">
            {sheets.map(([icon, name], i) => (
              <button
                key={name}
                onClick={() => {
                  change(-1);
                  pick(i);
                  go(2);
                }}
              >
                <span aria-hidden="true">{icon}</span>
                {name}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              change(priorityMode);
              go(2);
            }}
          >
            View outreach priorities
          </button>
          {resources()}
          <details>
            <summary>Follow-ups and handoffs</summary>
            {data.opportunities
              .filter(
                (o) =>
                  !o.archived_at &&
                  o.source === "Outreach" &&
                  !["lost", "won", "live"].includes(o.stage),
              )
              .sort((a, b) =>
                String(a.next_action_date).localeCompare(
                  String(b.next_action_date),
                ),
              )
              .map((o) => (
                <div key={o.id}>
                  <button onClick={() => open(o.id)}>
                    {o.next_action_date} · {o.owner_name} ·{" "}
                    {
                      data.accounts.find((a) => a.id === o.account_id)
                        ?.organization
                    }{" "}
                    — {o.next_action}
                  </button>
                </div>
              ))}
          </details>
          <button onClick={advanced}>Full marketing workspace</button>
        </>
      ) : step === 4 ? (
        <>
          <h1>Inquiry saved</h1>
          <p>
            {info.org} · {done.owner_name} · {done.next_action_date}
          </p>
          <p>{done.next_action}</p>
          <p>Recorded in Marketing. No message was sent.</p>
          <button className="primary" onClick={() => open(done.id)}>
            View record
          </button>
          <button
            onClick={() => {
              set({
                org: "",
                contact: "",
                notes: "",
                owner: "Diana",
                date: "",
                action: "",
              });
              remember(null);
              finish(null);
              pick(null);
              change(-1);
              go(1);
            }}
          >
            New call
          </button>
        </>
      ) : (
        <>
          <small>MARKETING · STEP {step} OF 3</small>
          {step === 2 && draft === null && (
            <>
              <button
                onClick={() => {
                  if (
                    Object.keys(optional).some((k) => info[k]) ||
                    info.org ||
                    info.contact ||
                    info.notes ||
                    info.action ||
                    info.date
                  ) {
                    if (
                      !window.confirm(
                        "Discard unsaved inquiry notes and return to client types?",
                      )
                    )
                      return;
                    set({
                      org: "",
                      contact: "",
                      notes: "",
                      action: "",
                      date: "",
                      owner: "Diana",
                    });
                    remember(null);
                  }
                  warn("");
                  pick(null);
                  change(-1);
                  go(1);
                }}
              >
                ← Client types
              </button>
              <button onClick={() => window.print()}>
                {mode < 0 ? "Print call sheet" : "Print this section"}
              </button>
              {canWrite && (
                <button onClick={() => edit(body)}>Edit guide</button>
              )}
            </>
          )}
          {step === 2 && draft !== null ? (
            <>
              <label>
                Edit shared guide for {label}
                {mode === priorityMode && (
                  <p>
                    One line per prospect in priority order. Type number |
                    organization | opportunity.{" "}
                    {sheets.map((a, i) => i + 1 + " " + a[1]).join(", ")}
                  </p>
                )}
                <textarea
                  disabled={busy}
                  rows={20}
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                />
              </label>
              <button
                className="primary"
                disabled={busy || !draft.trim()}
                onClick={() =>
                  run(async () => {
                    if (
                      mode === priorityMode &&
                      parse(draft).some(
                        (a) =>
                          a.length !== 3 ||
                          !sheets.some((_, i) => String(i + 1) === a[0]) ||
                          !a[1] ||
                          !a[2],
                      )
                    )
                      throw Error(
                        "Each row needs a type number, organization and opportunity separated by |.",
                      );
                    const v = await write(
                      "materials",
                      {
                        title: key,
                        kind: "other",
                        segment: mode >= sheets.length ? "all" : segment,
                        status: "draft",
                        body: draft,
                      },
                      record?.status === "draft" ? record : undefined,
                    );
                    update({ ...overrides, [key]: v });
                    edit(null);
                    await reload();
                  })
                }
              >
                Save guide
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  edit(null);
                  warn("");
                }}
              >
                Cancel
              </button>
            </>
          ) : step === 2 ? (
            <>
              {index !== null && (
                <>
                  <button onClick={() => change(mode === -1 ? index : -1)}>
                    {mode === -1
                      ? "Full guide, FAQs and product ideas"
                      : "Back to short call sheet"}
                  </button>
                  {info.org ? (
                    <p>
                      <strong>{info.org}</strong>{" "}
                      {
                        rows.find(
                          (a) => a[1]?.split(" — ")[0] === info.org,
                        )?.[2]
                      }
                    </p>
                  ) : (
                    rows.some((a) => Number(a[0]) === index + 1) && (
                      <details>
                        <summary>Suggested clients</summary>
                        {targets(false)}
                      </details>
                    )
                  )}
                </>
              )}
              {mode < sheets.length && title && <aside className="no-print">
<p>{shop.name==="Skilled Crafting" ? "Private preview · Do not share with customers" : "Customer examples"}</p>
<a href={exampleUrl(guideFor(title,segment))} target="_blank" rel="noopener noreferrer">View examples for {title} ↗</a>
<details><summary>Browse all project examples</summary>
{Object.entries(examples).map(([id,name])=><p key={id}><a href={exampleUrl(id)} target="_blank" rel="noopener noreferrer">{name} ↗</a></p>)}</details></aside>}
<div className="paper">
                <h2>{label}</h2>
                {mode === priorityMode ? (
                  <>
                    <p>
                      Suggested order based on timing and fit. Verify suppliers
                      and purchasing authority. Confirm uncertain school names
                      and PTO status before outreach.
                    </p>
                    {rows.length ? (
                      targets(true)
                    ) : (
                      <p>Use Edit guide to add the internal prospect list.</p>
                    )}
                  </>
                ) : (
                  <article>
                    {body.split("\n").map((line, i, lines) => (
                      <span key={i}>
                        {mode >= 0 &&
                        line &&
                        (!i || !lines[i - 1]) &&
                        !line.startsWith("•") &&
                        line.length < 100 ? (
                          <strong>{line}</strong>
                        ) : (
                          line
                        )}
                        {"\n"}
                      </span>
                    ))}
                  </article>
                )}
              </div>
              {index !== null && canWrite && (
                <button className="primary" onClick={() => go(3)}>
                  Add client and notes →
                </button>
              )}
              {resources()}
            </>
          ) : (
            <>
              <button disabled={busy} onClick={() => go(2)}>
                ← Call sheet
              </button>
              <h2>{title} inquiry</h2>
              <form onSubmit={save}>
                {field(
                  "org",
                  "Organization — choose an existing name or enter a new one",
                )}
                <datalist id="organizations">
                  {data.accounts
                    .filter((a) => !a.archived_at)
                    .map((a) => (
                      <option key={a.id} value={a.organization} />
                    ))}
                </datalist>
                {match && (
                  <p>Using existing organization · {match.organization}</p>
                )}
                {field("contact", "Contact name and preferred email or phone")}
                {field(
                  "notes",
                  "What do they need? Include quantity, event date and permission to follow up.",
                  "notes",
                )}
                <details>
                  <summary>More contact and project details (optional)</summary>
                  {Object.entries(optional).map(([k, l]) => (
                    <div key={k}>
                      {field(
                        k,
                        l,
                        k === "email"
                          ? "email"
                          : k === "phone"
                            ? "tel"
                            : "text",
                      )}
                    </div>
                  ))}
                </details>
                <details>
                  <summary>
                    Handoff checklist and suggested introduction
                  </summary>
                  <article>{reference(sheets.length + 2)}</article>
                </details>
                <label>
                  Who follows up?
                  <select
                    disabled={busy}
                    value={info.owner}
                    onChange={(e) => set({ ...info, owner: e.target.value })}
                  >
                    <option value="Diana">Diana — follow up</option>
                    <option value="Matt">Matt — prepare handoff</option>
                  </select>
                </label>
                {field("action", "Next action")}
                {field("date", "Follow-up date", "date")}
                <p>This saves an internal record. No email is sent.</p>
                <button disabled={busy} className="primary">
                  {busy
                    ? "Saving…"
                    : info.owner === "Matt"
                      ? "Save handoff for Matt"
                      : "Save follow-up"}
                </button>
              </form>
            </>
          )}
        </>
      )}
      {error && (
        <p role="alert">
          {created && !done
            ? "Organization saved. Inquiry still needs saving. "
            : ""}
          {error}
        </p>
      )}
    </main>
  );
}
