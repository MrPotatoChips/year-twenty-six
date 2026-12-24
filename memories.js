/* Your year. Each month has four memories, and each memory opens into an album.
   To ship real photos with the site, put files next to this page and list them:
     { title: "First snow", note: "...", photos: ["photos/jan-1.jpg", "photos/jan-2.jpg"] }
   Without "photos", the "art" lines below paint sample pictures (see pictures.js). */
const YEAR = 2026;
const MEMORIES = [
  [ // January
    { title: "First light of the year", note: "We got up in the dark to see the first sunrise.", art: ["dawn sun peaks hills pines:9 people:2", "dawn peaks lake pines:6 bird:5", "day table mug", "dawn sun peaks ground people:3 snow"] },
    { title: "The snowman contest", note: "Ours leaned to the left. We called it character.", art: ["day hills pines:7 ground snowman people:2 snow", "day hills ground snowman", "day clouds peaks ground cabin:1 snowman snow", "dusk hills pines:9 people:4 snow"] },
    { title: "Cabin weekend", note: "No signal, one stove, a very long card game.", art: ["night stars moon peaks pines:8 cabin:1 snow", "dusk peaks cabin:2 pines:5", "night window:snow mug", "day peaks hills cabin:1 pines:9"] },
    { title: "The long trail", note: "Six kilometres up, and hot chocolate at the top.", art: ["day clouds peaks hills road pines:8 people:1", "day peaks sun hills people:2", "day clouds peaks bird:7", "grey peaks hills pines:12 snow"] }
  ],
  [ // February
    { title: "Lantern night", note: "The whole street turned red and gold.", art: ["night stars city lanterns:9 people:3", "night lanterns:14", "dusk city lanterns:7 people:5", "night moon fireworks city lanterns:5"] },
    { title: "Skating on the lake", note: "Nobody stayed upright for long.", art: ["dusk peaks lake people:4", "dawn sun hills lake pines:6 people:2", "dusk hills lake bird:4 pines:8", "night moon stars lake pines:7"] },
    { title: "Dinner for two", note: "The small place on the corner, table by the window.", art: ["night window:city cake", "night city moon people:2", "dusk table cake mug", "night stars city lake"] },
    { title: "Fireworks from the bridge", note: "We heard each one a second late.", art: ["night fireworks lake bridge", "night fireworks city people:4", "night stars fireworks hills lake", "dusk city lake bridge"] }
  ],
  [ // March
    { title: "Under the blossoms", note: "They lasted nine days. We went on eight of them.", art: ["day hills ground trees:6 people:2 petals", "day clouds blossoms petals", "dawn sun hills lake trees:5 blossoms", "dusk ground road trees:7 petals"] },
    { title: "Picnic on the hill", note: "The wind took the napkins and we let it.", art: ["day clouds hills ground trees:2 picnic people:2", "day hills ground kite people:1", "day table cake mug petals", "gold sun hills ground trees:4 people:3"] },
    { title: "The new bicycle", note: "Bought on Saturday, muddy by Sunday.", art: ["day hills road ground bike", "day blossoms ground bike petals", "gold sun hills ground bike", "day clouds hills road trees:6"] },
    { title: "Rowing at noon", note: "Two oars, and no agreement on direction.", art: ["day clouds hills lake boat trees:3", "dawn sun lake boat blossoms", "day hills lake boat bird:4", "dusk hills lake boat petals"] }
  ],
  [ // April
    { title: "Tulip fields", note: "Rows of colour all the way to the dike.", art: ["day clouds hills tulips", "day clouds tulips people:2", "dawn sun hills tulips", "grey hills tulips rain"] },
    { title: "Caught in the rain", note: "One umbrella between three of us.", art: ["grey city ground umbrella rain", "grey hills ground umbrella people:2 rain", "grey window:rain mug", "grey hills road trees:5 rain"] },
    { title: "Birthday cake", note: "Slightly burnt, entirely eaten.", art: ["day table cake", "dusk window:city cake", "night table cake mug", "day hills ground picnic people:4"] },
    { title: "After the storm", note: "The sky cleared just as we gave up on it.", art: ["day rainbow clouds hills tulips", "day rainbow hills lake", "gold rainbow hills ground trees:4", "day rainbow clouds hills road people:2"] }
  ],
  [ // May
    { title: "The meadow walk", note: "Shoes off by the second field.", art: ["day clouds hills ground flowers people:2", "gold sun hills flowers", "day hills road trees:5 flowers", "day clouds peaks hills flowers bird:4"] },
    { title: "Kites on Sunday", note: "One is still in the oak tree.", art: ["day clouds hills ground kite people:2", "day clouds kite", "gold sun hills kite people:3", "day hills trees:3 kite"] },
    { title: "Lunch in the grass", note: "Bread, cherries and a great many ants.", art: ["day hills ground trees:3 picnic flowers", "day table cake mug", "day clouds hills picnic people:3", "gold hills ground picnic bike"] },
    { title: "River bend", note: "Cold enough to make everyone shout.", art: ["day peaks hills lake trees:5", "day hills lake people:3", "dusk hills lake trees:6 bird:5", "day clouds lake boat trees:3"] }
  ],
  [ // June
    { title: "Lavender at dusk", note: "You could smell it from the train.", art: ["dusk sun hills lavender", "gold sun hills lavender people:2", "dusk hills lavender trees:2", "dawn hills lavender balloon:1"] },
    { title: "Balloon morning", note: "Up at four, floating by six.", art: ["dawn sun hills balloon:5", "dawn clouds balloon:1", "dawn peaks hills balloon:7 lavender", "day clouds hills ground balloon:3 people:3"] },
    { title: "The longest day", note: "Still light at ten. Nobody went home.", art: ["gold sun hills ground people:5", "dusk hills ground fire people:4", "gold sun lake boat", "dusk stars hills trees:4 people:2"] },
    { title: "Open road", note: "Windows down, map upside down.", art: ["day clouds peaks road", "gold sun hills road", "dusk peaks road bird:5", "day hills road lavender"] }
  ],
  [ // July
    { title: "The first swim", note: "We ran in before the bags were down.", art: ["day clouds sea people:3", "day clouds sea palms:3", "gold sun sea people:2", "day sea sand parasol"] },
    { title: "Island hopping", note: "Four islands, one sunburnt nose.", art: ["day clouds peaks sea boat", "day sea boat bird:5", "dusk sun peaks sea boat", "day clouds sea sand palms:4 boat"] },
    { title: "Afternoon shade", note: "Nothing was planned and nothing happened.", art: ["day sea sand parasol palms:2", "day sand parasol parasol", "day table mug", "gold sun sea sand palms:3"] },
    { title: "Sunset on the sand", note: "The best seat was free.", art: ["dusk sun sea sand people:2", "dusk sun sea palms:4", "dusk sun sea bird:7 boat", "night moon stars sea sand fire"] }
  ],
  [ // August
    { title: "Night under canvas", note: "The tent only fell down once.", art: ["night stars peaks pines:8 tent", "night stars moon hills tent tent", "dusk peaks pines:6 tent people:2", "dawn sun hills pines:7 tent"] },
    { title: "Around the fire", note: "The same three songs, louder each time.", art: ["night stars pines:9 ground fire people:4", "night ground fire", "dusk hills ground fire people:3", "night stars ground tent fire"] },
    { title: "Counting shooting stars", note: "Twenty-three, if you believe everyone.", art: ["night stars meteors hills people:2", "night stars meteors peaks lake", "night stars meteors pines:12", "night moon stars hills people:4"] },
    { title: "Fireflies", note: "We turned off every torch and waited.", art: ["night hills trees:5 ground fireflies", "night ground fireflies people:2", "night lake pines:7 fireflies", "dusk trees:6 ground fireflies"] }
  ],
  [ // September
    { title: "Harvest", note: "Gold in every direction.", art: ["gold sun hills wheat", "gold hills ground bales:4", "day clouds hills wheat people:2", "dusk sun hills ground bales:3"] },
    { title: "Back on the bike", note: "Twelve kilometres and one flat tyre.", art: ["gold sun hills road bike", "day hills wheat bike", "gold hills trees:4 road", "dusk sun hills bike"] },
    { title: "Farm stand breakfast", note: "Eggs, jam and gossip.", art: ["dawn table mug cake", "gold hills cabin:1 ground bales:2", "dawn sun hills cabin:2 trees:3", "day table pumpkins:3 mug"] },
    { title: "Migrating birds", note: "They were leaving, and we stayed to watch.", art: ["gold sun hills bird:14", "dusk lake reeds bird:9", "dawn sun wheat bird:11", "gold clouds hills lake bird:7"] }
  ],
  [ // October
    { title: "The red forest", note: "A path you could hear with every step.", art: ["gold hills ground trees:9 leaves", "day hills road trees:8 people:2 leaves", "gold sun trees:10 leaves", "day peaks hills lake trees:7"] },
    { title: "Pumpkin patch", note: "We chose the least round one.", art: ["gold hills ground pumpkins:7", "day hills cabin:1 ground pumpkins:5 people:2", "dusk table pumpkins:3", "night moon ground pumpkins:5"] },
    { title: "Costume night", note: "Three ghosts and somebody's uncle.", art: ["night moon hills trees:5 pumpkins:3 people:4", "night moon city bird:9", "night cabin:2 pumpkins:4", "night table pumpkins:2 cake"] },
    { title: "Coffee and rain", note: "A whole afternoon in one window seat.", art: ["grey window:rain mug", "grey city umbrella rain", "gold table mug leaves", "grey hills trees:6 rain leaves"] }
  ],
  [ // November
    { title: "Fog on the marsh", note: "The boards disappeared ten steps ahead.", art: ["grey hills lake reeds", "dawn sun lake reeds bird:4", "grey lake reeds boat", "grey pines:12 lake"] },
    { title: "The old jetty", note: "We sat until our tea went cold.", art: ["grey hills lake bridge people:2", "dusk sun lake bridge", "grey window:rain mug", "dawn hills lake boat"] },
    { title: "Everyone at the table", note: "Eleven chairs, none of them matching.", art: ["dusk window:city cake mug", "night table cake pumpkins:2", "dusk table mug cake", "night stars cabin:1 trees:4 people:5"] },
    { title: "Last leaves", note: "One tree held on until the thirtieth.", art: ["grey hills ground trees:1 leaves", "grey hills road trees:4", "dusk sun hills trees:2 people:1", "grey lake trees:5 bird:6"] }
  ],
  [ // December
    { title: "Lights in the village", note: "Every window had a candle in it.", art: ["night stars peaks cabin:4 snow", "night moon hills cabin:3 xmas snow", "dusk peaks cabin:5", "night cabin:2 pines:6 people:3 snow"] },
    { title: "Finding the tree", note: "It looked much smaller outside.", art: ["day hills pines:14 people:2 snow", "night ground xmas people:3", "dusk hills pines:8 xmas", "night window:snow xmas"] },
    { title: "Northern lights", note: "Nobody said anything for ten minutes.", art: ["night aurora stars peaks lake", "night aurora stars pines:10 people:2", "night aurora hills cabin:1", "night aurora stars peaks tent"] },
    { title: "Home for the holidays", note: "The kettle was already on.", art: ["night window:snow xmas mug", "night stars cabin:1 xmas snow", "night table cake mug", "night fireworks hills cabin:4"] }
  ]
];
