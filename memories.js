/* Ang taon mo. Each month has four memories, and each memory opens into an album.

   WHERE TO PUT YOUR PICTURES
   1. Copy the picture files into the "images" folder next to this file.
   2. List them in that memory's images: [ ], in the order you want them shown:
        images: ["images/sinulog-1.jpg", "images/sinulog-2.jpg"],
      The first one is the picture on the road. Add as many as you like.
   Use JPG, PNG or WebP. Capital letters count: "Beach.JPG" is not "beach.jpg".

   While images is empty, the "art" lines paint sample pictures instead (see pictures.js). */
const YEAR = 2026;
const MEMORIES = [
  [ // Enero
    {
      title: "Sinulog sa Cebu",
      note: "Pit Señor! Paos kaming lahat pag-uwi.",
      images: [],
      art: ["day clouds church ground banderitas people:5", "gold sun church ground people:4 confetti", "day clouds banderitas confetti", "night stars church fireworks people:3"]
    },
    {
      title: "Unang almusal ng taon",
      note: "Sinangag, itlog, tuyo, at tirang hamon.",
      images: [],
      art: ["dawn table silog mug", "dawn sun hills kubo:1 palms:2", "day table silog", "gold window:palms mug"]
    },
    {
      title: "Fiesta sa barangay",
      note: "Bawat bahay, may handa. Bawat bahay, kumain kami.",
      images: [],
      art: ["day clouds hills kubo:3 banderitas", "day table lechon", "day ground banderitas people:5", "dusk kubo:2 banderitas people:4"]
    },
    {
      title: "Liga sa kanto",
      note: "Naka-tsinelas lang, pero parang finals.",
      images: [],
      art: ["day clouds palms:3 hoop people:3", "gold sun hoop people:2", "dusk city hoop people:4", "day hills kubo:1 hoop"]
    }
  ],
  [ // Pebrero
    {
      title: "Panagbenga",
      note: "Amoy bulaklak ang buong Session Road.",
      images: [],
      art: ["day clouds peaks hills flowers people:3", "day hills pines:7 flowers", "gold sun hills flowers people:2", "day clouds pines:6 ground flowers banderitas"]
    },
    {
      title: "Lamig sa Baguio",
      note: "Nakahanap din ng dahilan para mag-jacket.",
      images: [],
      art: ["grey peaks hills pines:12", "dawn sun peaks pines:9 people:2", "grey window:pines mug", "grey pines:10 road people:1"]
    },
    {
      title: "Strawberry picking",
      note: "Mas marami ang nakain kaysa naiuwi.",
      images: [],
      art: ["day clouds peaks hills strawberries", "day peaks strawberries people:2", "day table strawberrycup", "dawn sun hills strawberries"]
    },
    {
      title: "Date sa Burnham",
      note: "Dalawang bangka, isang mais.",
      images: [],
      art: ["day clouds pines:8 lake boat", "gold sun hills lake boat pines:5", "dusk hills lake pines:7 people:2", "night city moon people:2"]
    }
  ],
  [ // Marso
    {
      title: "Chocolate Hills",
      note: "Dalawang daang baitang. Sulit.",
      images: [],
      art: ["day clouds chocohills people:2", "gold sun chocohills", "dawn sun chocohills bird:5", "day clouds chocohills road"]
    },
    {
      title: "Graduation day",
      note: "Umiyak si Nanay bago pa tumugtog ang martsa.",
      images: [],
      art: ["day clouds church ground people:5", "gold sun hills ground people:4 confetti", "day table lechon", "dusk banderitas people:4"]
    },
    {
      title: "Halo-halo weather",
      note: "Unang init ng tag-araw, unang baso.",
      images: [],
      art: ["day table halohalo", "gold table halohalo halohalo", "day clouds store ground people:3", "day palms:4 store"]
    },
    {
      title: "Roadtrip sa probinsya",
      note: "Apat na oras, limang stopover.",
      images: [],
      art: ["day clouds hills road jeep", "gold sun hills palms:4 road", "day chocohills road jeep", "dusk sun hills road bird:6"]
    }
  ],
  [ // Abril
    {
      title: "Island hopping",
      note: "Tatlong isla, isang sunog na ilong.",
      images: [],
      art: ["day clouds karst sea bangka", "day karst sea sand people:3", "gold sun karst sea bangka", "day clouds sea bangka bird:5"]
    },
    {
      title: "Boodle fight sa tabing-dagat",
      note: "Walang plato, walang hiya-hiya.",
      images: [],
      art: ["day sea sand boodle", "day palms:4 sand boodle", "day clouds sea sand palms:3 people:5", "dusk sun sea sand fire people:4"]
    },
    {
      title: "Visita Iglesia",
      note: "Pitong simbahan, isang maghapon.",
      images: [],
      art: ["day clouds church ground people:3", "gold sun church palms:3", "dusk church candles", "day hills church road"]
    },
    {
      title: "Sunset sa Boracay",
      note: "Tumahimik ang lahat nang limang minuto.",
      images: [],
      art: ["dusk sun sea paraw", "dusk sun sea sand people:2", "dusk sun sea palms:4", "dusk sun sea bird:7 paraw"]
    }
  ],
  [ // Mayo
    {
      title: "Santacruzan",
      note: "Si Ate ang Reyna Elena. Ako ang tagahawak ng payong.",
      images: [],
      art: ["dusk church ground flowers people:5", "day clouds church banderitas people:4", "night stars candles people:5", "gold sun church flowers"]
    },
    {
      title: "Pahiyas sa Lucban",
      note: "Pati bubong, nakakain.",
      images: [],
      art: ["day clouds pahiyas", "day pahiyas people:4", "gold pahiyas banderitas", "day table kiping"]
    },
    {
      title: "Reunion ng angkan",
      note: "May mga pinsan akong noon ko lang nakilala.",
      images: [],
      art: ["day clouds hills kubo:2 people:5", "day table lechon", "dusk kubo:1 palms:3 people:5", "night stars kubo:2 fire people:4"]
    },
    {
      title: "Ligo sa ilog",
      note: "Tumalon muna bago nagtanong kung malalim.",
      images: [],
      art: ["day peaks hills lake palms:3 people:3", "day hills lake trees:5", "day clouds lake kubo:1 palms:3", "gold hills lake people:2"]
    }
  ],
  [ // Hunyo
    {
      title: "Unang ulan",
      note: "Lumabas kaming lahat para maligo.",
      images: [],
      art: ["grey hills kubo:2 rain people:3", "grey palms:5 ground rain", "grey window:rain mug", "grey hills ground umbrella rain"]
    },
    {
      title: "Mayon, walang ulap",
      note: "Limang minuto lang siyang nagpakita.",
      images: [],
      art: ["dawn mayon palay", "day clouds mayon palay carabao", "gold sun mayon palms:4", "dusk mayon lake"]
    },
    {
      title: "Taniman kasama si Lolo",
      note: "Magtanim ay di biro. Totoo pala.",
      images: [],
      art: ["day clouds hills palay carabao", "day hills palay people:3", "dawn sun palay carabao", "grey hills palay kubo:1 rain"]
    },
    {
      title: "Araw ng Kalayaan",
      note: "Nakasabit na ang watawat bago mag-alas-sais.",
      images: [],
      art: ["day clouds hills ground flag people:3", "dawn sun flag", "day clouds city flag people:4", "day church ground flag"]
    }
  ],
  [ // Hulyo
    {
      title: "Traffic sa ulan",
      note: "Dalawang kanta lang dapat ang biyahe.",
      images: [],
      art: ["night city street jeep rain", "grey city street jeep jeep rain", "night city street umbrella rain", "dusk city street jeep"]
    },
    {
      title: "Lugaw pag bumabagyo",
      note: "May itlog, may toyo, may kwento.",
      images: [],
      art: ["grey table lugaw", "grey window:rain lugaw", "night table lugaw mug", "grey store rain people:2"]
    },
    {
      title: "Tambay sa sari-sari store",
      note: "Isang softdrinks, tatlong oras.",
      images: [],
      art: ["dusk store people:3", "day clouds store ground people:2", "night stars store people:3", "grey store rain"]
    },
    {
      title: "Videoke hanggang umaga",
      note: "Walang kumanta ng My Way. Sinigurado namin.",
      images: [],
      art: ["night videoke people:3", "night kubo:2 people:5 stars", "night videoke confetti", "dusk store videoke"]
    }
  ],
  [ // Agosto
    {
      title: "Hagdan-hagdang palayan",
      note: "Mas matanda pa raw sa lahat ng kilala ko.",
      images: [],
      art: ["day clouds terraces", "dawn sun terraces people:2", "gold sun terraces kubo:2", "grey terraces rain"]
    },
    {
      title: "Buwan ng Wika",
      note: "Barong ni Tatay, hiniram ko.",
      images: [],
      art: ["day clouds kubo:2 banderitas people:5", "day clouds hills flag people:4", "gold kubo:1 ground people:3", "day church banderitas"]
    },
    {
      title: "Akyat sa Batad",
      note: "Pababa, madali. Pabalik, ibang usapan.",
      images: [],
      art: ["day clouds terraces road people:2", "day peaks hills trees:6 people:1", "day clouds terraces bird:5", "dusk terraces kubo:3"]
    },
    {
      title: "Kape sa bundok",
      note: "Barako, walang asukal, walang signal.",
      images: [],
      art: ["dawn window:pines mug", "dawn table mug", "dawn sun peaks hills kubo:1", "grey peaks pines:9 kubo:1"]
    }
  ],
  [ // Setyembre
    {
      title: "Ber months na!",
      note: "Unang araw pa lang, may tugtog na sa mall.",
      images: [],
      art: ["dusk kubo:2 parol:3", "night city parol:5", "gold sun kubo:1 parol:2 palms:2", "night stars parol:7"]
    },
    {
      title: "Anihan",
      note: "Ginto hanggang sa dulo ng tanaw.",
      images: [],
      art: ["gold sun hills wheat", "gold hills wheat people:3", "day clouds hills wheat carabao", "dusk sun hills wheat kubo:1"]
    },
    {
      title: "Saranggola sa bukid",
      note: "Nasa puno pa rin yung isa.",
      images: [],
      art: ["day clouds hills ground kite people:2", "gold sun wheat kite", "day clouds kite", "day hills palms:3 kite people:3"]
    },
    {
      title: "Merienda sa kubo",
      note: "Turon, kapeng mainit, at tsismis na mas mainit.",
      images: [],
      art: ["gold table turon mug", "day hills kubo:1 palms:3", "gold kubo:1 people:4", "dusk table turon"]
    }
  ],
  [ // Oktubre
    {
      title: "MassKara sa Bacolod",
      note: "Ang sakit ng pisngi ko kakangiti.",
      images: [],
      art: ["night masks:3 confetti", "dusk city masks:5", "night city street people:5 confetti", "day clouds banderitas masks:3"]
    },
    {
      title: "Inasal at sinamak",
      note: "Unli rice. Tinotoo namin.",
      images: [],
      art: ["night table inasal", "dusk table inasal mug", "night store people:3", "night city street people:4"]
    },
    {
      title: "Tubuhan sa hapon",
      note: "Matamis pati hangin.",
      images: [],
      art: ["gold sun cane road", "gold cane carabao", "dusk sun cane bird:8", "day clouds hills cane people:2"]
    },
    {
      title: "Sembreak",
      note: "Umuwi, natulog, kumain, inulit.",
      images: [],
      art: ["day clouds hills kubo:1 palms:3 people:2", "gold sun lake bangka", "day sea sand palms:3", "dusk kubo:1 fire people:4"]
    }
  ],
  [ // Nobyembre
    {
      title: "Undas",
      note: "Kandila, bulaklak, at kwento tungkol kay Lola.",
      images: [],
      art: ["night stars candles flowers", "dusk hills candles people:4", "night moon trees:4 candles", "night candles"]
    },
    {
      title: "Kwentong aswang",
      note: "Sabay-sabay kaming nag-CR pagkatapos.",
      images: [],
      art: ["night moon trees:5 kubo:1", "night stars ground fire people:4", "night moon palms:5 bird:9", "night kubo:2 fireflies"]
    },
    {
      title: "Alitaptap sa bakawan",
      note: "Pinatay ang makina, tapos nagliwanag ang mga puno.",
      images: [],
      art: ["night stars trees:6 lake fireflies", "night lake bangka fireflies", "night trees:8 fireflies", "dusk hills lake trees:6 bangka"]
    },
    {
      title: "Gawaan ng parol",
      note: "Papel de hapon sa buhok, pandikit sa sahig.",
      images: [],
      art: ["dusk table parolcraft", "night parol:5", "dusk store parol:3", "night stars kubo:2 parol:3"]
    }
  ],
  [ // Disyembre
    {
      title: "Simbang Gabi",
      note: "Siyam na madaling-araw. Nakumpleto namin!",
      images: [],
      art: ["night stars church parol:3 people:4", "night moon church candles", "dawn church people:4", "night church parol:5"]
    },
    {
      title: "Bibingka at puto bumbong",
      note: "Mainit pa, nasa labas pa lang ng simbahan.",
      images: [],
      art: ["night table bibingka mug", "night store parol:2 people:3", "dawn table bibingka", "night church store"]
    },
    {
      title: "Higanteng parol",
      note: "Sumasayaw ang ilaw sa tugtog ng banda.",
      images: [],
      art: ["night giantparol people:4", "night giantparol", "night stars city giantparol", "night giantparol confetti people:3"]
    },
    {
      title: "Noche Buena",
      note: "Alas-dose na. Kainan na!",
      images: [],
      art: ["night window:city lechon", "night stars kubo:3 parol:4", "night table bibingka turon", "night parol:4 people:5"]
    }
  ]
];
