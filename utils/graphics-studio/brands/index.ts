// The Brands templates: 48 sample businesses × 8 goals = 384. A port of the developer's brands.js. The data
// below (businesses, events, needs) and the body of `make` are copied from it unchanged, so every template
// starts with the same words and colours; only the types are added. Each sample business is fictional.

import type { Design, FormatKey } from "@/utils/graphics-studio/types";

// industry, specialty, sample merchant, colors, feature, offer, offer detail, action, search terms, service codes
type Entry = [string, string, string, string, string, string, string, string, string, number[]?];

export interface BrandProfile {
  i: number;
  industry: string;
  specialty: string;
  name: string;
  colors: string[];
  feature: string;
  offer: string;
  detail: string;
  action: string;
  tags: string;
  service: string[];
}

 const names=['Partner spotlight','Fan offer','Game day sponsor','Postgame reward','Team fundraiser','Affiliate offer','Sponsored need','Event invitation'];
 const looks=['Rally','Vista','Edit','Signal','Drive','Market','Terrace','Pulse'];
 const audience=['Sponsorship','Affiliate','Sponsorship','Affiliate','Sponsorship','Affiliate','Sponsorship','Sponsorship'];
 const services=['Quick service','Fast casual','Casual dining','Family dining','Fine dining','Café & bakery','Delivery & takeout','Food trucks','Catering','Buffets','Sports grills','Dessert shops','Vegetarian & vegan','Pop-ups'];
 // Industry, specialty, sample merchant, colors, feature, offer, offer detail, action, search terms, service codes.
 const entries: Entry[] = [
 ['Healthcare','Sports medicine','Harbor Health','0a9488 083942 c3f5e8','Care for the home team','Open house','Meet our sports medicine team on Saturday.','Reserve a spot','hospital urgent care clinic pediatric family health physicals medical doctors'],
 ['Insurance','Home & auto','Oakline Insurance','20428d 101e43 f7cf83','Home field advantage','Meet your agent','Ask our local team about home and auto coverage.','Request a quote','home auto car renters agency life property agent family'],
 ['Dental','Family dentistry','Brightbay Dental','207be8 102c59 c5f3fd','Smiles in the stands','Smile day','Meet our dental team and take a tour.','Book a visit','dentist orthodontics braces dental care oral family clinic'],
 ['Automotive','Dealership','Apex Motors','ef532b 131a23 f4e9d3','Drive the team forward','Test drive day','See the new lineup before the game.','Book a test drive','cars truck SUV dealer rental auto dealership'],
 ['Clothing','Apparel & streetwear','Offcourt Supply','ce3b21 331f20 ffe5c6','Wear the win','25% off','Save on our weekend hoodie collection.','Shop the drop','clothes fashion outerwear athletic apparel hoodies sports uniforms retail store'],
 ['Electronics','Audio & devices','Waveform','6c56ef 171437 cfc9ff','Turn up the crowd','20% off','Save on select wireless headphones.','Shop audio','technology tech audio headphones computers gaming devices electronics'],
 ['Sporting goods','Footwear & gear','Stride Lab','c6f537 131b13 f7fadf','Set the pace','15% off','Save on select running shoes and training gear.','Shop the gear','sneakers equipment shoes footwear running sports retail'],
 ['Banking','Credit union','Juniper Union','10735c 092f2b e3fa9a','Invested in our team','Money night','Join a family budgeting workshop at the branch.','Save a seat','financial services credit union banking bank finance card'],
 ['Fitness','Gyms & training','Forge Athletics','ff5328 242124 f9e5cf','Train together','Free day pass','Try one coached training session at our gym.','Claim a pass','personal training gym strength sports workout wellness yoga'],
 ['Travel & lodging','Hotels & resorts','Solway Hotels','107e91 0b3c45 ffe4a2','Stay for the game','15% off','Book a tournament weekend at our team rate.','Book a room','travel resort motel lodging hospitality hotel accommodation tournament'],
 ['Home services','Repair & construction','Ridgeway Works','ffbc2e 19243a f9f4e9','Built for our community','Free estimate','Talk with our team about your next home project.','Request a visit','plumbing carpenter hardware roofing HVAC electrical landscaping'],
 ['Grocery','Markets & produce','Grove Market','387b31 153a2a f5e79c','Fuel the whole team','$10 off','Save on a grocery order of $60 or more.','Get the coupon','supermarket food produce groceries farmers market nutrition'],
 ['Restaurants','Burgers','Stack House','e33521 4b130d ffdb51','Stacked for game day','2 for $16','Get two classic cheeseburgers after the game.','Order now','fast food smash burger drive thru hamburger fries diners American',[0,1,6,10]],
 ['Restaurants','Pizza','Slice Social','c12821 56170f ffd64b','A slice for every fan','2 for $24','Take home two large one-topping pizzas.','Order now','Italian pizzeria pie pizza slice takeout delivery',[0,1,2,3,6,8,9]],
 ['Restaurants','Mexican & tacos','Cantina Sol','ffbd1f 142e5a fdf1cc','Taco night is on','3 for $9','Choose any three street tacos from our game day menu.','Order tacos','Latin Mexican Tex Mex tacos burritos quesadillas',[0,1,2,6,7,8]],
 ['Restaurants','Chicken & wings','Hot Corner','fc6125 231917 ffe6af','Bring the heat','12 for $12','Pick up a dozen wings in your favorite sauce.','Order wings','chicken tenders sports bar pub grills wings fried poultry',[0,1,2,6,8,10]],
 ['Restaurants','Coffee & tea','Drift Coffee','98542e 361f18 f6e6c7','Early games. Good coffee.','Buy one, get one','Get a second iced latte free with your first.','Visit the café','coffee espresso cafe boba tea drinks doughnuts donuts cafe',[0,5,6,7,13]],
 ['Restaurants','Ice cream & desserts','Swirl Club','dd367c 581b44 fde2ec','Scoop up a win','Free scoop','Add a second scoop to any regular cone.','Show this offer','dessert frozen yogurt gelato ice cream candy custard sweets',[0,3,5,6,7,11,13]],
 ['Restaurants','Sushi & Japanese','Mori Table','b92824 1b1c1e ffead6','Roll into game day','20% off','Save on two or more signature sushi rolls.','Order online','sushi Japanese poke hibachi Asian seafood',[1,2,4,6,9]],
 ['Restaurants','Barbecue','Oak & Ember','cb4722 2d1913 ffcc76','Smoked for the squad','$8 off','Save on a family brisket platter for four.','Pick up a platter','barbecue BBQ southern smokehouse ribs brisket pulled pork soul food',[1,2,3,6,7,8,10]],
 ['Restaurants','Salads & bowls','Field Greens','529342 16382d ecf2a6','Fresh off the field','$3 off','Build a grain bowl with your favorite greens.','Build a bowl','health healthy vegan vegetarian bowls salads gluten free plant based',[1,5,6,8,12]],
 ['Restaurants','Deli & sandwiches','West End Deli','a12827 43221b ffdf93','Subs for the squad','Free side','Add a side to any full-size sandwich.','Order pickup','sandwiches subs hoagies delicatessen bagels soup wraps fast food',[0,1,5,6,8]],
 ['Restaurants','Bakery & pastries','Golden Crumb','b46c32 472718 ffe8b9','Baked for the bleachers','6 for $15','Share a box of six butter croissants.','Reserve a box','pastry bakery bagels cookies pies donuts cakes bread patisserie',[0,5,6,8,11,13]],
 ['Restaurants','Breakfast & brunch','Daybreak Diner','f2ac20 3c271c fff3ca','Before the whistle','Kids eat free','Get a kids’ breakfast with an adult entrée.','Plan your visit','pancakes breakfast brunch diner waffle egg American buffet',[2,3,5,6,9]],
 ['Healthcare','Physical therapy','Motion House','17789a 0b3348 bcecea','Backing every comeback','Meet the team','Join us for a tour of our therapy studio.','Reserve a spot','health rehab rehabilitation sports injury physical therapy PT'],
 ['Vision care','Eyewear & optometry','Line of Sight','c36855 422d31 fce8da','See every play','15% off','Save on select frames and sports sunglasses.','Browse frames','vision optometrist optician eyewear glasses health'],
 ['Education','Tutoring & learning','Brightpage','6450cc 191c49 ffe178','Rooted in learning','Open house','Meet our tutors and explore after-school programs.','Book a tour','school learning childcare camp education day care tutor test prep'],
 ['Real estate','Residential realty','Everstead Realty','275349 152e29 e7dbb5','At home in the stands','Open house','Tour our newest local listing this Saturday.','See the listing','mortgage homes broker real estate realtor housing'],
 ['Beauty & grooming','Barber & salon','Clubhouse Cuts','b46537 262220 f4dec3','A fresh cut for kickoff','$5 off','Save on a haircut during rivalry week.','Book a chair','haircuts hair salon beauty barber spa nails grooming'],
 ['Automotive','Service & tires','Pitlane Auto','e73a30 191e24 f6efd6','Ready for road games','$20 off','Save on select tire and alignment services.','Book service','tires garage auto repair maintenance oil change service'],
 ['Travel & lodging','Transportation & travel','Awayday Travel','2c65ca 172849 fed096','Follow the team','10% off','Save on select tournament travel packages.','Explore trips','flights transportation airline bus rental car team travel'],
 ['Home & furniture','Furniture & décor','Birch Living','466849 243634 f8e5b5','The best seat at home','20% off','Save on select sofas for your watch party.','Shop furniture','home furnishings living room sofa appliances retail'],
 ['Entertainment','Family attractions','Neon Lanes','ab46ee 1e0b4e e5b7ff','Keep the fun rolling','Two for one','Get a second game of bowling on us.','Reserve a lane','bowling recreation cinema theater movies arcade family fun attractions'],
 ['Pets','Pet care & supplies','Home Team Pets','206a4f 132e26 f8d460','Four paws. One team.','$8 off','Save on a pet supply purchase of $45 or more.','Shop pet supplies','vet veterinary pet supplies dog cat grooming'],
 ['Telecom','Internet & wireless','Signal Sky','185de2 0d1d52 baf2ff','Always in the huddle','15% off','Save on select phone cases and accessories.','Shop accessories','cell phone mobile wireless internet technology telecom electronics'],
 ['Florists & gifts','Flowers & gifts','Petal Post','bf3965 562341 f3d7e8','Celebrate senior night','$5 off','Save on a custom senior night bouquet.','Order flowers','floral bouquet flowers florist gifts gifts and celebrations'],
 ['Restaurants','Italian & pasta','Via Campo','a73426 1a3526 f3e5bc','Pasta for the team','Dinner for $32','Share two pasta entrées and a house salad.','Book a table','Italian Mediterranean pasta spaghetti trattoria European',[2,3,4,6,8]],
 ['Restaurants','Seafood','Dockside Catch','0c7494 103444 f9dc84','Fresh from the coast','15% off','Save on a family seafood platter.','See the menu','fish shrimp lobster crab seafood coastal oyster',[1,2,3,4,6,9]],
 ['Restaurants','Steakhouse','North Range','a54831 251615 eebc80','A cut above','$15 off','Save on dinner orders of $75 or more.','Reserve a table','steak grill steakhouse chop house American fine dining Brazilian',[2,3,4,10]],
 ['Restaurants','Chinese','Lucky Wok','d4292b 3c1920 ffdb6b','Wok it home','Family meal $28','Share two entrées, rice and spring rolls.','Order takeout','Chinese dim sum Asian wok buffet Cantonese Szechuan',[0,1,2,3,6,8,9]],
 ['Restaurants','Thai','Basil Lane','1b8985 103639 ffe4a1','Bring the flavor','$4 off','Save on two signature noodle dishes.','Order dinner','Thai Southeast Asian noodles stir fry pad thai curry',[1,2,4,6,12]],
 ['Restaurants','Indian','Marigold Kitchen','dc5a20 4a241e ffdf83','Bring everyone together','Free naan','Get fresh naan with two curry entrées.','See the menu','Indian South Asian tandoori curry biryani vegetarian buffet',[1,2,3,4,6,8,9,12]],
 ['Restaurants','Mediterranean','Olive Court','166753 153530 f4db97','A table for the team','15% off','Save on a shareable mezze platter.','Order a platter','Mediterranean Middle Eastern Greek Turkish halal kebabs falafel',[1,2,4,6,8,12]],
 ['Restaurants','Smoothies & juice','Blend Bench','e03569 511438 fbec91','Blend in the win','Buy one, get one','Get a second fruit smoothie free with your first.','Pick your blend','smoothies juice drinks acai healthy protein vegan',[0,1,5,6,7,11,12]],
 ['Restaurants','Caribbean','Island Eleven','efb329 143832 fbf0ca','Turn up the flavor','Combo for $12','Get jerk chicken, plantains and rice.','Order a combo','Jamaican Caribbean Latin island Cuban jerk soul food',[1,2,3,6,7,8]],
 ['Restaurants','Ramen & noodles','Ramen Run','dc432b 221917 fdeac3','Get in the bowl','Free topping','Add a signature topping to any ramen bowl.','See the menu','Japanese noodles ramen Asian pho Vietnamese Korean soup',[0,1,2,6]],
 ['Restaurants','Food trucks','Street Bites','ffc126 202324 f7efd4','Find us after the game','$3 off','Save on a combo at our stadium food truck.','Find the truck','concessions stadium pop up food trucks caterer street food festival',[0,6,7,8,13]],
 ['Restaurants','Family dining','Hearth & Table','995134 2d261f f4dfb8','Gather after the game','10% off','Save on dinner for the whole family.','Book a table','American restaurant diner family dining sit down buffet grill French international fusion catering',[2,3,4,6,8,9,10]]
 ];



 const events: [string, string, string][] = [
 ['Sideline open house','Tour the sports medicine center and meet our athletic trainers.','Save a spot'],
 ['Meet your agent','Bring your questions about protecting a new home or first car.','Reserve a seat'],
 ['Smile day','Meet the dentists and join our family brushing workshop.','Book a tour'],
 ['Team car wash','Bring your car to the dealership and meet the players at the wash.','Find the lot'],
 ['Jersey drop','Try on the new fan collection and customize a jersey in the store.','View the lineup'],
 ['Sound check','Try our new headphones at the game day listening station.','Reserve a demo'],
 ['Run club','Join the team for a relaxed two-mile run and a shoe fitting.','Join the run'],
 ['Money night','Bring the family for a hands-on workshop on saving for college.','Save a seat'],
 ['Open gym','Meet the coaches for a free team workout and a tour of our gym.','Join the workout'],
 ['Welcome reception','Meet visiting teams and coaches in our hotel courtyard.','RSVP today'],
 ['Build day','Help us refresh the dugout before the season starts.','Volunteer'],
 ['Pack the pantry','Bring a shelf-stable item to our team food drive at the market.','See the wish list'],
 ['Burger bash','Meet the team and vote for our new game day burger.','Find a table'],
 ['Pizza night','Grab a slice with the team and enter the halftime trivia contest.','Reserve a table'],
 ['Taco Tuesday','Build your own taco plate and meet the players at our salsa bar.','Join the team'],
 ['Wing night','Help the team choose this season’s signature wing sauce.','See the flavors'],
 ['Coffee with coach','Meet the coaching staff over fresh coffee before practice.','Save your seat'],
 ['Ice cream social','Share a sundae with the team and vote for the next flavor.','See the menu'],
 ['Sushi class','Learn to roll your own sushi with our chef and the team captains.','Save a seat'],
 ['Team cookout','Meet the team at our backyard barbecue after the game.','Join the cookout'],
 ['Build a bowl','Create your own grain bowl with our chef and the team.','Reserve a bowl'],
 ['Sub night','Help the team build the next signature sandwich on our menu.','Join us'],
 ['Bake sale','Pick out fresh pastries at the team’s neighborhood bake sale.','See the menu'],
 ['Pancake breakfast','Start game day with the coaching staff and a stack of pancakes.','Reserve a seat'],
 ['Meet our therapists','Tour the movement lab and meet our physical therapy staff.','Book a tour'],
 ['Frame fitting','Try sports frames and meet the team at our eyewear showcase.','See the styles'],
 ['Study hall','Bring a homework question and meet the tutors after practice.','Join study hall'],
 ['Open house','Walk through our latest listing and meet the neighborhood team.','View the home'],
 ['Fresh cut night','Meet our barbers and choose a game day haircut.','Book a chair'],
 ['Road trip check','Bring your car for a tire check before the next away game.','Reserve a time'],
 ['Travel night','Plan the next tournament trip with our travel team.','Meet an advisor'],
 ['Watch party','Catch the away game from our showroom’s best seats.','Reserve a seat'],
 ['Bowling night','Bring the family and bowl a game with the team.','Reserve a lane'],
 ['Paws at the park','Bring your dog for a family walk and team photo.','Register your pet'],
 ['Tech night','Try new devices and meet our mobile support team.','Book a demo'],
 ['Senior bouquets','Create a custom bouquet to celebrate a graduating athlete.','Reserve flowers'],
 ['Pasta night','Share a pregame pasta dinner with players and coaches.','Reserve a table'],
 ['Seafood social','Bring the family to our team shrimp boil on the patio.','Find a table'],
 ['Senior dinner','Celebrate the graduating class over a special team dinner.','Reserve a table'],
 ['Dumpling night','Join our chef and the team for a dumpling workshop.','Save a seat'],
 ['Noodle night','Meet the team over our chef’s favorite Thai noodle dishes.','See the menu'],
 ['Family feast','Join players and families for a shared curry and naan dinner.','Reserve a table'],
 ['Mezze night','Share a table with coaches and try our newest small plates.','Book a table'],
 ['Smoothie pop-up','Taste the team’s new fruit blends and pick the next flavor.','Find the stand'],
 ['Island cookout','Bring the family for jerk chicken and a team photo on the patio.','See the menu'],
 ['Ramen night','Create a custom noodle bowl at our team topping bar.','Book a table'],
 ['Food truck rally','Meet the team and explore the food trucks outside the stadium.','See the lineup'],
 ['Team supper','Gather the whole family for dinner with the players and coaches.','Book a table']
 ];

 const profiles: BrandProfile[]=entries.map(([industry,specialty,name,colors,feature,offer,detail,action,tags,svc=[]],i)=>({i,industry,specialty,name,colors:colors.split(' ').map(c=>'#'+c),feature,offer,detail,action,tags,service:svc.map(k=>services[k])}));
 const industries=[...new Set(profiles.map(q=>q.industry))].sort();
 // [business, goal, look] for the 24 picked first in the library; the loop adds the other 24.
 const lead: [number,number,number][]=[[13,1,0],[0,0,1],[5,5,3],[3,2,4],[1,0,2],[4,1,5],[16,3,6],[2,0,7],[12,3,4],[6,1,7],[17,5,1],[9,1,2],[14,4,5],[10,6,0],[8,7,3],[27,0,6],[44,1,0],[7,2,1],[18,5,2],[32,7,3],[29,1,4],[35,6,6],[11,4,7],[20,5,5]];
 for(let i=0;i<profiles.length;i++)if(!lead.some(([n])=>i===n))lead.push([i,(i*3+1)%8,(i*5+1)%8]);
 // The library's order: every business once per goal, [business, goal].
 const all: [number,number][]=Array.from({length:8},(_,j)=>lead.map(([i,k]): [number,number]=>[i,(k+j)%8])).flat();
 const id=(i: number,g: number)=>`brand-${i}-${g}`;
 const needs: [string, string][] = [['A safer sideline','athletic training supplies'],['The road to regionals','team bus travel'],['New gear for the team','practice uniforms'],['Every mile counts','tournament travel'],['Ready for the season','new team jerseys'],['Replay every play','video equipment'],['Lace up the team','new training shoes'],['Back the band','band instruments'],['Stronger together','weight room upgrades'],['Room for the team','overnight tournament stays'],['Light up the field','stadium lighting'],['Fuel the team','pregame meals']];
 // The starting design for business `i` with goal `g`.
 function make(i: number,g: number,format: FormatKey='portrait'): Design{
  const r=profiles[i],food=r.industry==='Restaurants',service=[0,1,2,7,24,26,27].includes(i),[primary,secondary,accent]=r.colors;
  const [,goal,look]=lead.find(([j])=>j===i) as [number,number,number],p=(look+8+g-goal)%8;
  const mark=r.name.replace(/[^a-z0-9 ]/gi,'').split(' ').filter(Boolean).map(a=>a[0]).join('').slice(0,2).toUpperCase();
  const brand={school:r.name,team:r.specialty,mark,primary,secondary,accent,logo:''};
  const sponsor={enabled:true,tag:['Proud partner of','Fan special for','Backing','Celebrating','Benefiting','In partnership with','Supporting','Hosted with'][g],name:'Westbrook Wolves',logo:''};
  const need=needs[food?11:i%12],give=service?'Our team will match gifts to the athletics fund up to $500.':food?'We’ll give $2 to the team for each qualifying meal.':'We’ll give $5 to the team for each qualifying purchase.';
  const details=['Friday night lights','Home opener','Senior night','Game day','Rivalry night','Friday tipoff','Playoff night','Homecoming'];
  const [headline,invitation,action]=events[i],eventTime=[14,21].includes(i)?'Tue, Oct 12   •   5–8 PM':[16,22,23,43].includes(i)?'Sat, Oct 9   •   8–11 AM':food?'Sat, Oct 9   •   5–8 PM':[4,5,7,17,26,28,30,31,32,34].includes(i)?'Sat, Oct 9   •   6–8 PM':'Sat, Oct 9   •   10 AM – 1 PM';
  const card=[
   ['Community partner',r.feature,food?'Meet the local kitchen cheering on our athletes this season.':service?'Our local team is proud to sponsor student athletics.':'Proudly sponsoring our local athletes all season long.',food?'Explore our menu':'Meet our team','','Official athletics partner   /   2027–28'],
   ['Fan special',r.offer,r.detail,r.action,service?'':'FANS','This weekend only   •   At participating locations'],
   ['Game day sponsor',details[i%8],['Varsity football','Girls’ soccer','Varsity volleyball','Boys’ basketball','Girls’ volleyball','Girls’ basketball','Boys’ soccer','Varsity football'][i%8]+'   /   vs. Central','Get tickets','','Fri, Oct 8   •   7 PM   /   Gates open at 6 PM'],
   ['Postgame reward',service?'Fan appreciation':r.offer,service?'Stop by our table after the game for a free team poster.':r.detail,service?'Visit our table':r.action,service?'':'WIN','Show your game ticket   •   Valid on game day only'],
   ['Team fundraiser',service?'Double your impact':food?'Dine for the team':'Shop for the team',give,service?'Make a gift':food?'Order for pickup':'Shop to support',service?'':'TEAM','Sat, Oct 9   •   10 AM – 8 PM   /   Up to $500 total'],
   ['Affiliate partner',r.offer,r.detail,r.action,service?'':'HOME','We may earn a commission if you use our link.'],
   ['Community pledge',need[0],'We’ve pledged $1,000 toward '+need[1]+'.','View the project','','Community sponsorship   /   2027–28 season'],
   ['You’re invited',headline,invitation,action,'',eventTime+'   /   '+(food?'Main Street location':'Free admission')]
  ][g];
  const [eyebrow,title,body,cta,code,terms]=card;
  const text={sport:r.specialty,eyebrow,title,body,cta,code,terms,url:''};
  return {version:1,kind:'brand',sector:i,title:names[g]+' · '+r.specialty,k:g+8,p,format,brand,sponsor,text,rows:[],media:{photo:i,src:'',type:'image',mode:'photo',x:50,y:[0,2,4,8,24,28].includes(i)?(i===8?0:12):50,zoom:100,mono:false,tint:0},opponentLogo:'',font:'pack',caseStyle:'pack',page:0};
 }

export const Brands={make,profiles,services,names,industries,looks,audience,all,id};
