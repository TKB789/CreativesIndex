/*
  Word lists and the idea generator.

  Every craft in crafts.js names the lists it may draw from, so soap gets
  scents and a sonnet gets a story. To add an idea, add a line to a list.
  An idea reads:  [project] [join] [theme]. [Mood] [Limit]
*/
const THEMES = {
  scene: { join: " ", items: [
    "a lighthouse in heavy fog", "an old fox crossing a frozen field", "a market stall at closing time",
    "starlings over a winter field", "a fairground before it opens", "a mountain pass after snow",
    "a derelict greenhouse full of weeds", "the moon over wet rooftops", "sunflowers past their best",
    "a deep-sea creature with its own light", "a train platform late at night", "a library after closing",
    "a roadside diner at 3am", "a ferris wheel in the rain", "a paper boat in a gutter",
    "a whale asleep beneath a small boat", "a kitchen lit by candles", "the last tree on a building site",
    "a swimming pool drained for winter", "a harbour in the hour before dawn", "an astronaut making breakfast",
    "a stray cat on a warm car", "a storm seen from an attic window", "a night bus with one passenger" ] },
  still: { join: " ", items: [
    "a bowl of lemons in hard side light", "a pair of worn boots", "a teapot on a windowsill", "a violin on a chair",
    "a crumpled paper bag", "three eggs on a cloth", "a coat hanging on a door", "a glass of water",
    "your own hand, resting", "a half-peeled orange", "a stack of unwashed cups", "an old key and its shadow",
    "a pinecone", "a folded shirt", "a pear beside something metal", "a houseplant that needs watering" ] },
  seen: { join: " ", items: [
    "the light in one room", "reflections after rain", "a stranger’s shadow", "hands at work",
    "a street corner you pass every day", "doors that are all the same colour", "something waiting to be thrown away",
    "a table after a good meal", "windows seen from outside at dusk", "a friend doing what they do best",
    "weeds growing where they shouldn’t", "steam, smoke or fog", "a shop just before it opens", "repairs people have made" ] },
  portrait: { join: " ", items: [
    "a face half turned away", "someone asleep", "a friend looking out of a window", "your own face in a dark mirror",
    "an older person laughing", "someone lit by a phone screen", "a face remembered from childhood", "someone listening closely" ] },
  moving: { join: " ", items: [
    "people waiting for a bus", "someone cooking", "a pet that won’t keep still", "people in a café",
    "a friend getting up from a chair", "dancers in a video", "birds at a feeder", "people carrying heavy things" ] },
  fore: { join: " ", items: [
    "a hand reaching towards you", "your own feet", "a reclining figure", "a bottle lying on its side",
    "a staircase from the bottom step", "a chair from directly above", "a pencil pointing at your eye" ] },
  sky: { join: " ", items: [
    "a bank of sea fog", "a sunset behind smoke", "rain falling on far hills", "clouds breaking after a storm",
    "mist lifting off a river", "the last light on snow", "a moon behind thin cloud", "a dust storm on the horizon" ] },
  figure: { join: " ", items: [
    "a sleeping fox", "a fish mid-turn", "an owl with its eyes shut", "a hare sitting upright", "a grumpy toad",
    "a heron", "a bear on its back", "a snail carrying a house", "a crow with something shiny", "a tortoise",
    "a whale with a calm face", "a goat standing its ground" ] },
  motif: { join: " inspired by ", items: [
    "moss on a stone wall", "the rings of a felled tree", "frost on a window", "a tide pool", "the inside of a shell",
    "a magpie’s wing", "terraced hillsides", "lichen on slate", "a sky with no moon", "a river seen from the air",
    "a ploughed field", "a distant thunderstorm", "seed heads in winter", "fish scales", "a honeycomb",
    "cracked dry mud", "a floor you remember from childhood", "rain on a dark pond" ] },
  look: { join: " inspired by ", items: [
    "a magpie", "deep water", "a thunderstorm", "a moth’s wings", "stained glass", "autumn bracken", "a coral reef",
    "a frozen lake", "a tropical bird", "embers", "a poisonous mushroom", "a peony coming apart" ] },
  palette: { join: " in the colours of ", items: [
    "a bonfire", "early frost", "a ripe fig", "the sea on a grey day", "a citrus stall", "a purple dusk",
    "dry summer grass", "a brick wall and ivy", "a stormy evening", "strawberries and cream", "a pine wood", "old denim" ] },
  bloom: { join: " in the colours of ", items: [
    "a bonfire", "early frost", "a ripe fig", "a citrus stall", "a purple dusk", "dry summer grass",
    "strawberries and cream", "a pine wood", "a bowl of plums", "butter and lemon", "a peach orchard" ] },
  land: { join: " modelled on ", items: [
    "a mossy woodland floor", "a rocky desert", "a cliff edge", "a fern gully", "a dry riverbed", "a mountain path", "a volcanic island" ] },
  scent: { join: " scented with ", items: [
    "orange and clove", "cedar and black pepper", "lavender and rosemary", "peppermint and eucalyptus",
    "bergamot and black tea", "rose and cardamom", "lemon and thyme", "vanilla and tobacco leaf", "grapefruit and basil", "fig and sandalwood" ] },
  bread: { join: " with ", items: [
    "rye and caraway", "olives and rosemary", "walnuts and honey", "roast garlic", "toasted seeds", "potato and thyme",
    "figs and fennel seed", "cheddar and spring onion", "sun-dried tomato and basil" ] },
  sweet: { join: " flavoured with ", items: [
    "pear and cardamom", "orange and dark chocolate", "raspberry and rose", "hazelnut and coffee", "lemon and bay",
    "ginger and lime", "sour cherry and almond", "salted caramel", "plum and star anise", "tahini and honey" ] },
  drink: { join: " built around ", items: [
    "pink grapefruit", "cucumber and mint", "smoked tea", "rhubarb", "ginger and lime", "blackberry and sage",
    "fresh pineapple", "cold-brew coffee", "apple and thyme" ] },
  savoury: { join: " with ", items: [
    "ginger and garlic", "caraway", "dill and mustard seed", "chilli and spring onion", "juniper", "turmeric and black pepper" ] },
  phrase: { join: " ", items: [
    "‘Back in ten minutes’", "‘Mind the tide’", "‘Slow down, you live here’", "‘Soup today’", "the name of someone you miss",
    "‘Leave the light on’", "‘Good things take ages’", "your own address", "‘Please touch’", "a sentence you overheard this week" ] },
  story: { join: " ", items: [
    "a lighthouse keeper who fears the dark", "two sisters dividing up a house", "a letter delivered forty years late",
    "the last customer of the night", "a town where nobody will discuss the river", "a borrowed coat with something in the pocket",
    "a wedding guest nobody recognises", "a man who repairs other people’s clocks", "a dog that knows the way",
    "neighbours who have only met through a wall", "a child who keeps a secret badly", "the day the phones stopped",
    "someone rehearsing an apology", "a map with one place scratched out", "a piano that has to be moved",
    "two strangers stuck on a ferris wheel" ] },
  tale: { join: " ", items: [
    "a kitchen you remember", "a time you got lost", "something you broke", "a teacher who noticed you",
    "a journey that went wrong", "an object you should have kept", "the first place that felt like yours",
    "a smell that takes you back", "a small kindness from a stranger", "a job you were bad at", "a change of mind" ] },
  fact: { join: " ", items: [
    "a shop that has outlasted its neighbours", "someone who fixes things", "a tree everyone walks past",
    "your street’s strangest building", "a recipe that has been handed down", "a hobby you find baffling",
    "what people carry in their bags", "an object you use every day", "the first hour of the morning",
    "a sound that is disappearing", "one very ordinary bench" ] },
  world: { join: " ", items: [
    "a city built on the backs of whales", "a town where it is always dusk", "an island that moves each winter",
    "a kingdom run by librarians", "a village inside a glacier", "a desert crossed only by boat",
    "a forest that remembers visitors", "a station between two planets", "a valley where sound is money", "a city of rooftop farmers" ] },
  place: { join: " ", items: [
    "a clockmaker’s workshop", "a harbour in winter", "a corner shop at night", "a greenhouse on a rooftop",
    "a treehouse in a storm", "a tiny cinema", "an attic full of radios", "a mountain railway station", "a noodle bar in the rain",
    "a lighthouse kitchen", "a wizard’s untidy study", "an abandoned petrol station" ] },
  motion: { join: " ", items: [
    "a teacup sneaking off a table", "a kite escaping its string", "a seed growing too fast", "a shadow that won’t follow its owner",
    "a snail winning a race", "a paper boat meeting a whale", "a sock looking for its pair", "a lamp that is afraid of the dark",
    "a small cloud following someone", "a chair learning to walk", "a moth in love with the moon", "a stone that wants to fly" ] },
  drama: { join: " ", items: [
    "someone waiting for news", "a burglar who has met the cat", "a tour guide who is lost", "a king with hiccups",
    "someone carrying an enormous invisible cake", "a ghost on their first day", "a waiter hiding a disaster",
    "someone opening a letter", "a detective who has just realised", "a person saying goodbye badly", "an explorer in a supermarket" ] },
  gripe: { join: " ", items: [
    "self-checkout machines", "people who say ‘quick question’", "flat-pack furniture", "group chats", "a houseplant that hates you",
    "being early", "hotel showers", "the one drawer that won’t close", "small talk in lifts", "reusable bags" ] },
  sound: { join: " that feels like ", items: [
    "the last train home", "rain on a tin roof", "a city waking up", "a long drive at night", "a slow tide",
    "running down a hill", "a house settling", "a busy kitchen", "the first warm day", "an argument in the next room", "falling snow" ] },
  listen: { join: " ", items: [
    "a kettle coming to the boil", "footsteps on different ground", "a street after rain", "a door with a history",
    "wind finding a gap", "a crowd heard through a wall", "a small engine", "water in old pipes", "birds before sunrise", "a busy kitchen" ] },
  game: { join: " ", items: [
    "tending a lighthouse", "rival gardeners", "smuggling cheese", "restoring an old map", "running a night train",
    "moths and lanterns", "a very slow heist", "beekeepers in a drought", "ghosts sharing a house", "crossing thin ice" ] },
  event: { join: " ", items: [
    "a night market", "a repair café", "a swimming club for beginners", "a festival of kites", "a library’s hundredth birthday",
    "a late-night ferry", "a village film night", "a plant swap", "a stargazing evening", "a tiny radio station" ] },
  client: { join: " ", items: [
    "a beekeeper", "a night-shift nurse", "two musicians who like quiet", "someone with nine hundred books", "a retired sailor",
    "a family who love to cook", "a painter who needs north light", "a birdwatcher", "a potter and three cats" ] }
};

const MOODS = {
  image: ["quiet", "eerie", "tender", "tense", "wistful", "dreamlike", "warm", "lonely", "hopeful", "uneasy", "gentle", "mysterious"],
  story: ["quiet", "eerie", "tender", "tense", "wistful", "sly", "hopeful", "deadpan", "restless", "bittersweet", "warm", "absurd"],
  comic: ["playful", "deadpan", "tender", "mischievous", "dreamlike", "suspenseful", "bittersweet", "joyful"]
};

const LIMITS = {
  draw: ["Stop after thirty minutes.", "Leave at least half the page empty.", "Do it a second time straight after, from memory.", "Keep it smaller than your palm.", "Begin with the darkest part.", "Use only three tones."],
  paint: ["Mix everything from three colours.", "Use only your largest brush.", "Finish in one sitting.", "Leave one area completely plain.", "Make the shadows a colour, never black.", "Keep it postcard-sized."],
  tech: ["Keep it small enough for a postcard.", "Use one light source.", "Leave a third of the surface empty.", "Work from the darkest area to the lightest.", "Spend five minutes looking before you start."],
  soft: ["Use one light source.", "Work from mid-tones outwards.", "Keep the sharpest contrast near the eyes.", "Use only browns and greys."],
  gesture: ["Don’t erase anything.", "Fill a whole page.", "Start with the line of the spine.", "Leave out faces and detail.", "Halve your time for the last few."],
  line: ["Leave every wrong turn in.", "Fill the page edge to edge.", "Do it three times and keep the second.", "Take at least five minutes over it."],
  wet: ["Use two colours only.", "Don’t touch it once it starts to dry.", "Tilt the paper rather than using a brush for one passage.", "Paint three small versions side by side."],
  glazep: ["Use only three transparent colours.", "Let every layer dry fully.", "Keep the lightest area to a single glaze.", "Photograph it after each layer."],
  colour: ["Mix every shade yourself.", "Make a swatch strip first and stick to it.", "Leave out black.", "Paint it twice, with the light and shadow colours swapped."],
  chalk: ["Finish before the light goes.", "Use two colours.", "Make it work from one particular viewpoint.", "Leave a space for passers-by to add to."],
  mural: ["Use three colours.", "Make it readable from across a street.", "Design it around one large shape.", "Test it at A4 before you scale up."],
  print: ["Limit yourself to two inks.", "Make an edition of five.", "Let one area print solid.", "Try it on three different papers.", "Keep one happy misprint."],
  screen: ["Limit yourself to two inks.", "Make an edition of five.", "Let two inks overlap to make a third colour.", "Let one area print solid."],
  mono: ["Use one ink.", "Wipe with only a rag and your fingers.", "Pull three in a row without cleaning the plate.", "Press one real texture into the ink."],
  digi: ["Use one brush throughout.", "Work on a single layer.", "Choose five colours and stick to them.", "Work in grey first, then add colour."],
  sun: ["Make three exposures at different lengths.", "Use only things found within a hundred steps of home.", "Leave a wide white border.", "Overlap at least two layers."],
  sculpt: ["Make it fit in one hand.", "Leave the tool marks showing.", "Leave out all surface detail.", "Give it a base that belongs to it."],
  mache: ["Use only newspaper and paste for the form.", "Leave some newsprint showing.", "Paint it in two colours.", "Exaggerate one feature."],
  land: ["Use only what’s already on the ground.", "Leave living plants and nests alone.", "Photograph it, then let the weather have it.", "Finish before the light changes."],
  sand: ["Finish before it melts, dries or washes away.", "Use no tools but your hands.", "Photograph it from ground level.", "Add details using only what’s lying around."],
  found: ["Use no more than seven pieces.", "Don’t paint anything.", "Join it without glue.", "Let one object stay obvious."],
  print3d: ["Design it to print without supports.", "Keep it under three hours of printing.", "Make it from repeated copies of one shape.", "Test a small version first."],
  clay: ["Leave part of the clay unglazed.", "Keep the walls as even as you can.", "Add texture with one found object.", "Make two and compare them."],
  raku: ["Leave some of the clay bare to smoke black.", "Use one crackle glaze.", "Keep the shape very simple.", "Accept the first result."],
  glaze: ["Use two glazes and their overlap.", "Write down every step so you can repeat it.", "Leave one edge bare.", "Try the same design thick and thin."],
  glass: ["Use no more than three colours.", "Leave some of it clear.", "Plan how light will pass through it.", "Sketch it at full size first."],
  thread: ["Use only yarn, thread or cloth you already own.", "Keep to three colours.", "Hide a small initial in it.", "Make it for a specific person.", "Change the pattern once, halfway."],
  cloth: ["Use two dyes and whatever they make together.", "Leave part of the cloth undyed.", "Test it on a scrap first.", "Keep notes so you can repeat the best part."],
  dye: ["Keep a labelled sample of every result.", "Leave part of the cloth undyed.", "Use only plants you can identify.", "Dip one end twice as long as the other."],
  fold: ["Use paper you were about to recycle.", "Make the smallest version you can manage.", "Use no glue.", "Give it away folded flat, with instructions."],
  paper: ["Use only paper you already have.", "Keep to two colours.", "Make it small enough to post.", "Hide something for the reader to find."],
  letter: ["Use one tool throughout.", "Fit it into a perfect square.", "Do ten quick versions and keep one.", "Leave generous space all round.", "Make one letter much larger than the rest."],
  collage: ["Use only five pieces.", "Use no scissors.", "Limit it to two colours and one surprise.", "Include one scrap of handwriting."],
  zine: ["Finish it in one evening.", "Make ten copies and leave them in public places.", "Use black and one colour.", "Include a page the reader has to fill in."],
  kite: ["Use only paper, card, string and sticks.", "Make it fold flat.", "Test a small version first.", "Use two colours."],
  metal: ["Leave the hammer marks visible.", "Repeat one simple shape.", "Contrast one polished area with a rough one.", "Draw it at full size first."],
  wood: ["Use one species of wood.", "Leave out metal fixings.", "Let one natural flaw stay visible.", "Finish it with oil only.", "Use offcuts wherever you can."],
  whittle: ["Leave the knife marks.", "Keep some bark on.", "Use one knife.", "Make it fit in your pocket."],
  leather: ["Stitch it by hand.", "Cut it from a single piece.", "Leave the edges natural.", "Use thread in a contrasting colour."],
  basket: ["Use two shades of the same material.", "Keep it small enough to finish in a day.", "Add one band in a different weave.", "Gather at least part of the material yourself."],
  photo: ["Use one focal length.", "Take far more than you need, then be ruthless.", "Don’t include any faces.", "Shoot from below knee height.", "Use only natural light."],
  film: ["Take only one frame of each thing.", "Write down why you took each picture.", "Shoot everything within one mile.", "Wait a week before you look at them."],
  video: ["Keep the camera still.", "Use only natural light.", "Use three locations at most.", "Shoot it all in an afternoon.", "End on the image you started with."],
  docu: ["Use only shots that last ten seconds or more.", "Ask just three questions.", "Never show the most obvious thing.", "Finish with natural sound."],
  edit: ["Use no more than fifteen cuts.", "Let one shot run far longer than feels comfortable.", "Cut on sound, not picture.", "End five seconds earlier than planned."],
  essayv: ["Make one point.", "Open with the strongest image.", "Cut the script by a third before recording.", "Include one thing that proves you wrong."],
  vfx: ["Match the shadows before anything else.", "Keep the shot under five seconds.", "Add only one element.", "Make people doubt whether it’s an effect."],
  anim: ["Keep it under ten seconds.", "Make the end lead back to the start.", "Use two colours.", "Get the timing right before adding detail.", "Leave the background blank."],
  motiong: ["Use one typeface and two colours.", "Make it work with the sound off.", "Move only one thing at a time.", "Make it loop cleanly."],
  bread: ["Weigh everything.", "Let it prove overnight in the fridge.", "Score one simple pattern on top, if the shape allows.", "Give half of it away."],
  cake: ["Use one piping nozzle.", "Keep to three colours.", "Leave part of it undecorated.", "Colour it using only fruit, cocoa or spices."],
  sweets: ["Add one unexpected texture.", "Use no more than six ingredients.", "Finish each piece by hand.", "Pack some as a gift."],
  pastry: ["Use no more than eight ingredients.", "Leave the edges rough.", "Make a half batch and adjust the second half.", "Use fruit that’s in season where the recipe allows."],
  drink: ["Use three ingredients, not counting ice.", "Make the garnish edible.", "Get the balance right before you decorate it.", "Name it after someone."],
  plate: ["Use an odd number of elements.", "Leave a third of the plate or table empty.", "Use one accent colour.", "Do it in under five minutes."],
  ferment: ["Weigh the salt; follow a tested recipe.", "Taste it every other day and take notes.", "Label it with the date.", "Make two jars and vary one thing."],
  coffee: ["Change only one thing at a time.", "Write tasting notes in plain words.", "Serve it in your best cup.", "Share it with someone and compare notes."],
  flowers: ["Use one type of flower and two kinds of leaf.", "Include something from a verge or hedge you may pick from.", "Leave clear gaps between stems.", "Use an odd number of stems.", "Work without floral foam."],
  bonsai: ["Take away less than you think you should.", "Photograph it from the front before each cut.", "Choose a pot shallower than feels right.", "Keep a one-line diary of it for a month."],
  pressed: ["Use only flowers from one week.", "Leave wide margins.", "Label each plant by name.", "Include one stem or leaf in every arrangement."],
  terra: ["Use three kinds of plant at most.", "Leave one patch of bare stone.", "Give it one clear focal point.", "Choose plants that need the same amount of water."],
  garden: ["Reuse a container you already have.", "Photograph it from the same spot every week.", "Label everything by hand.", "Spend next to nothing."],
  tile: ["Use two colours and white.", "Leave one deliberate gap in the pattern.", "Draw it at full size first.", "Build it from one repeated shape."],
  burn: ["Use one tip throughout.", "Practise on an offcut first.", "Leave most of the wood bare.", "Use only lines, with no shading."],
  resin: ["Embed one small dried thing.", "Use one colour and clear.", "Pour it in two thin layers.", "Keep the design off-centre."],
  candle: ["Leave the wax undyed.", "Use a container you already own, if it’s heatproof.", "Test one before you make the rest.", "Make a handwritten label for it."],
  soap: ["Use one natural colour, such as clay or cocoa.", "Press a simple texture into the top.", "Wrap each one in plain paper with a handmade label.", "Use a mould you already own.", "Add one gentle exfoliant, such as ground oats."],
  fabric: ["Use fabric that has had another life.", "Mix one pattern with one plain.", "Put the best detail where only the owner will see it.", "Use a contrasting thread."],
  restore: ["Keep one sign of its age.", "Spend less than the cost of a takeaway.", "Photograph every stage.", "Do the least that will make it useful again."],
  story: ["Start as late in the events as you can.", "Never name the main feeling.", "Keep it to one room and one hour.", "Use no adverbs.", "Let the reader know something the character doesn’t.", "End on an action."],
  micro: ["Leave out the most important fact.", "Use only words of one or two syllables.", "Put the turn in the final word.", "Write five and keep one."],
  poem: ["Use no abstract nouns.", "Repeat one line three times.", "Don’t mention the subject by name.", "Include one exact number.", "End on an image."],
  formal: ["Allow yourself one broken rule.", "Use everyday words only.", "Write the last line first.", "Read it aloud and fix every stumble."],
  scene: ["Nobody may say what they want.", "Use one prop that changes hands.", "Make every line shorter than ten words.", "Let somebody leave too early.", "Set it all in one place."],
  essay: ["Begin with an object.", "Stay in the present tense.", "Leave out the lesson.", "Keep it under 500 words.", "Include one detail you’d rather not."],
  journal: ["Don’t stop to correct anything.", "Write by hand.", "Set a timer for fifteen minutes.", "Finish with one question."],
  world: ["Give it one rule that is never broken.", "Fit it on a single page.", "Include one ordinary resident and what they do all day.", "Include something the locals won’t explain."],
  song: ["Use three chords.", "Keep the title out of the lyrics.", "Sing it into your phone in one take.", "Make the chorus one repeated line."],
  comic: ["Use one colour plus black.", "Keep every panel the same size.", "Put the surprise in the last panel.", "Draw the characters as simply as you can."],
  board: ["Never repeat a camera angle.", "Include one extreme close-up.", "Use arrows, not words, for movement.", "Draw each frame in under two minutes."],
  concept: ["Start with twenty thumbnail silhouettes.", "Base one part on something real.", "Use a palette of four colours.", "Show the scale with a person."],
  pixel: ["Animate just one part of it.", "Use a single light source.", "Don’t use any blending or anti-aliasing.", "Use an existing palette of eight colours."],
  vector: ["Use circles, squares and triangles only.", "Use four flat colours.", "Make it legible at the size of a coin.", "Leave out all outlines."],
  code: ["Keep it under fifty lines.", "Use two colours.", "Make every run slightly different.", "Let the mouse change one thing."],
  model3d: ["Use one light and one accent colour.", "Build it from simple blocks.", "Keep it under 2,000 polygons.", "Tell a story with one misplaced object."],
  graphic: ["Use one typeface.", "Use one shape, one image or one word as the whole idea.", "Use two colours.", "Make it work in black and white first."],
  space: ["Design it around one window.", "Use three materials.", "Include one place to sit alone.", "Fit it into twenty square metres."],
  fashion: ["Use one fabric throughout.", "Exaggerate one proportion.", "Give it a pocket with a purpose.", "Do ten silhouettes before any detail."],
  costume: ["Spend as little as possible.", "Make sure the wearer can sit and dance.", "Pick one feature to exaggerate.", "Avoid sewing where you can."],
  makeup: ["Use three colours.", "Keep the rest of the skin bare.", "Make it deliberately asymmetrical.", "Do it in under thirty minutes."],
  hair: ["Use no more than six pins.", "Make it last a whole day.", "Do it without a mirror once you’ve learned it.", "Finish it with something from a drawer at home."],
  game: ["Make it teachable in one minute.", "Use only a pack of cards or a few dice.", "Give the losing player an advantage.", "Test it tonight, however rough.", "Allow just three possible actions."],
  puzzle: ["Test it on someone who will be honest.", "Give exactly one hint.", "Make the answer feel obvious afterwards.", "Keep it to one side of paper."],
  mini: ["Make most of it from packaging.", "Add one light.", "Leave a sign that someone has just left.", "Use one colour family.", "Let one detail be far better than the rest."],
  junk: ["Use nothing new except tape or glue.", "Finish in an hour.", "Give it one moving part.", "Build it with someone much younger or older than you."],
  puppet: ["Give it eyes from something unlikely.", "Decide how it walks before how it looks.", "Use only scraps.", "Give it a flaw and a name."],
  toy: ["Sand or finish it so it’s lovely to hold.", "Leave off any small loose parts.", "Use one bright colour.", "Make it for a particular child."],
  flash: ["Use black line only.", "Keep each design readable at coin size.", "Leave open space inside the shapes.", "Draw nothing you’ve seen on a flash sheet before."],
  perform: ["Do it in one take.", "Start in the middle.", "Leave one long silence.", "Do it once small, then once enormous.", "Perform it for one person."],
  improv: ["Speak only in questions.", "Stay seated throughout.", "Agree with everything anyone says.", "Let one object matter far too much."],
  comedy: ["Cut every line that isn’t a joke or a set-up.", "Return to the first joke at the end.", "Be on the wrong side of the argument.", "Try it out loud today."],
  voice: ["Change nothing but the pace between takes.", "Record it standing, then lying down.", "Give the character an audible smile.", "Whisper one line."],
  mime: ["Set it all in a space two steps wide.", "Repeat one gesture three times.", "Let your face change only once.", "Keep it to one minute."],
  dance: ["Stay in a space the size of a doormat.", "Keep your feet still throughout.", "Repeat one movement at three speeds.", "Do it with no music."],
  magic: ["Practise it fifty times before showing anyone.", "Use only borrowed objects.", "Film yourself and find the weak moment.", "Perform it without speaking."],
  circus: ["Practise over a bed or sofa.", "Plan what you’ll do when you drop something.", "Set it to one piece of music.", "Practise ten minutes a day for a week."],
  sound: ["Use three sounds at most.", "Include one sound recorded at home.", "Take away one part at the midpoint.", "Finish it today, however rough."],
  field: ["Don’t edit it.", "Stand still for the whole recording.", "Get as close as you safely can.", "Listen for one minute before you press record."],
  foley: ["Keep it under ten seconds.", "Do it with your eyes shut first.", "Use one vegetable.", "Play it to a friend and see if they can name it."],
  play: ["Use only five notes.", "Leave more silence than sound.", "Record the third attempt, whatever happens.", "Play it as quietly as you can."],
  beatbox: ["Use only three sounds.", "Keep it at one steady tempo.", "Add one breath as part of the rhythm.", "Record it in a tiled room."],
  fine: ["Keep it smaller than your hand.", "Leave part of it completely plain.", "Draw it at full size first.", "Make a quick practice piece first.", "Repeat one simple shape."],
  heritage: ["Ask someone who already does it for one piece of advice.", "Photograph every stage.", "Keep notes so you can do it better next time.", "Keep your first attempt, however wonky."],
  cook: ["Use no more than eight ingredients.", "Write down what you’d change next time.", "Make enough to share.", "Spend next to nothing."],
  digital: ["Finish a rough version today.", "Use two colours.", "Show it to one person before you polish it.", "Take away one thing you were sure about."],
  wear: ["Use something you already own as the starting point.", "Make it comfortable enough for a whole evening.", "Choose one feature to exaggerate.", "Keep to two colours."],
  sing: ["Practise it very slowly first.", "Record the third attempt, whatever happens.", "Learn it by watching or listening, not reading.", "Share it with one person."],
  dj: ["Include one song nobody will expect.", "Stay within ten beats per minute.", "End quieter than you began.", "Use only music you owned before this year."]
};

const pick = list => list[Math.floor(Math.random() * list.length)];

/* Pick something other than the current value, so a tap always changes it. */
function pickOther(list, current) {
  const rest = list.filter(item => item !== current);
  return pick(rest.length ? rest : list);
}

/* Build an idea. Anything in `keep` that still suits the craft is carried over. */
function makeIdea(craft, keep = {}) {
  const theme = THEMES[craft.theme];
  return {
    craft,
    project: keep.project || pick(craft.projects),
    theme: theme ? keep.theme || pick(theme.items) : null,
    mood: craft.mood ? keep.mood || pick(MOODS[craft.mood]) : null,
    limit: keep.limit || pick(LIMITS[craft.limits])
  };
}

/* Return a copy of the idea with one part swapped. */
function changePart(idea, part) {
  const lists = {
    project: idea.craft.projects,
    theme: idea.theme && THEMES[idea.craft.theme].items,
    mood: idea.mood && MOODS[idea.craft.mood],
    limit: LIMITS[idea.craft.limits]
  };
  return { ...idea, [part]: pickOther(lists[part], idea[part]) };
}

/* The words between project and theme: "a pair of candles" + " scented with ". */
const joinOf = idea => (idea.theme ? THEMES[idea.craft.theme].join : "");

function ideaText(idea) {
  const mood = idea.mood ? ` Let it feel ${idea.mood}.` : "";
  return `${idea.project}${joinOf(idea)}${idea.theme || ""}.${mood} ${idea.limit}`;
}
