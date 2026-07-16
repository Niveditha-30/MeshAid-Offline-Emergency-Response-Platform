import { FirstAidItem } from "../types";

export const FIRST_AID_GUIDES: FirstAidItem[] = [
  {
    id: "fa_cpr",
    title: "Cardiopulmonary Resuscitation (CPR)",
    category: "Life Support",
    steps: [
      "Verify the scene is safe for you and the victim.",
      "Check responsiveness: Tap the shoulder and shout 'Are you okay?'.",
      "Call 112 or direct someone nearby to call emergency dispatch and retrieve an AED.",
      "Check breathing: Look at the chest for rises and falls for no more than 10 seconds.",
      "If not breathing, perform 30 high-quality chest compressions (push hard, push fast in center of chest, 100-120 per min, 2 inches deep).",
      "Give 2 rescue breaths (tilt head, lift chin, pinch nose, blow for 1 second until chest rises).",
      "Repeat cycles of 30 compressions and 2 breaths until medical help arrives or an AED is ready."
    ],
    tips: [
      "Keep arms fully straight and use your upper body weight to push.",
      "Allow chest to fully recoil between compressions.",
      "If you are untrained or uncomfortable with rescue breaths, perform Hands-Only CPR (continuous rapid compressions)."
    ],
    icon: "Heart"
  },
  {
    id: "fa_burns",
    title: "Burns Triage & Action",
    category: "Injuries",
    steps: [
      "Immediately stop the burning process (douse flames, turn off electricity, remove chemicals).",
      "Cool the burn with cool, running tap water for 10 to 20 minutes. Do NOT use ice.",
      "Remove tight clothing, rings, or belts from the burn area before swelling begins.",
      "Cover the burn loosely with a clean, sterile non-stick bandage or clean cling wrap.",
      "Do NOT break blisters, as this increases infection risk.",
      "Administer simple over-the-counter pain relievers if available."
    ],
    tips: [
      "Never apply butter, oil, toothpaste, or home remedies to a burn—they trap heat and introduce bacteria.",
      "Seek emergency medical dispatch for any electrical burn, deep chemical burn, or burns covering the face, hands, or joints."
    ],
    icon: "Flame"
  },
  {
    id: "fa_snake",
    title: "Snake Bite Emergency",
    category: "Bites & Poison",
    steps: [
      "Move out of the snake's striking distance immediately.",
      "Keep the victim calm and absolutely still. Restrict movement to slow the spread of venom.",
      "Remove any tight clothing, rings, or jewelry near the bite before swelling begins.",
      "Position the bitten limb at or slightly below heart level.",
      "Clean the bite wound gently with clean water. Cover loosely with a clean dry dressing.",
      "Record the time of the bite and a visual description of the snake if possible."
    ],
    tips: [
      "Do NOT try to cut the wound, suck out venom, or apply a tourniquet.",
      "Do NOT apply ice or submerge the wound in water.",
      "Do NOT give the victim alcohol, caffeine, or medications that can thin the blood."
    ],
    icon: "ShieldAlert"
  },
  {
    id: "fa_heart",
    title: "Heart Attack (Myocardial Infarction)",
    category: "Medical Emergency",
    steps: [
      "Have the victim sit down, rest calmly, and try to remain quiet. Do NOT let them walk.",
      "Immediately call 112 or dispatch an emergency SOS.",
      "Ask if the victim has a history of heart conditions and has prescribed Nitroglycerin. Help them take it.",
      "Have the victim chew and swallow a standard adult Aspirin (325mg) or 2-4 baby Aspirins, unless allergic.",
      "Monitor breathing and consciousness closely. Be prepared to start CPR immediately if they go unconscious."
    ],
    tips: [
      "Common symptoms include squeezing chest pain, radiating pain in the left arm, neck or jaw, shortness of breath, and cold sweat.",
      "Never leave a heart attack victim unattended except to call for help."
    ],
    icon: "Activity"
  },
  {
    id: "fa_fracture",
    title: "Fractures and Splinting",
    category: "Injuries",
    steps: [
      "Control any active bleeding first by applying direct pressure with sterile dressings.",
      "Do NOT try to push a protruding bone back into the skin.",
      "Immobilize the injured area. Apply a splint using rolled-up magazines, wooden boards, or tree branches wrapped in cloth.",
      "Position the splint to support the joints above and below the suspected fracture. Secure with tape, bandages, or cloth.",
      "Check circulation (color, temperature, sensation) below the splinted area.",
      "Apply a cold compress wrapped in a towel to reduce swelling and pain."
    ],
    tips: [
      "Do not secure splints too tightly; it can cut off circulation.",
      "If the limb appears deformed, splint it in the position you found it; do not try to straighten it."
    ],
    icon: "Shield"
  },
  {
    id: "fa_flood",
    title: "Flood Safety & Evacuation",
    category: "Disaster Survival",
    steps: [
      "Gather your offline emergency supply kit immediately.",
      "Move to the highest ground or level of your building. If trapped in a building, climb to the roof. Do not climb into a closed attic.",
      "Avoid walking, swimming, or driving through flood waters. Just 6 inches of moving water can knock you down, and 12 inches can sweep a car away.",
      "If you must evacuate, turn off all main power switches and gas valves to prevent fire.",
      "Stay informed via radio or cached alerts on MeshAid."
    ],
    tips: [
      "Assume all floodwater is contaminated with chemicals, sewage, and debris.",
      "Never touch electrical equipment while standing in water or while wet."
    ],
    icon: "Waves"
  },
  {
    id: "fa_earthquake",
    title: "Earthquake - Drop, Cover, and Hold",
    category: "Disaster Survival",
    steps: [
      "DROP down onto your hands and knees. This protects you from being knocked over.",
      "COVER your head and neck under a sturdy table or desk. If no shelter is nearby, cover against an interior wall.",
      "HOLD ON to your shelter until shaking stops. If shaking shifts the shelter, move with it.",
      "If outdoors, move away from buildings, streetlights, utility wires, and trees.",
      "If in a vehicle, pull over safely to an open area, set the parking brake, and remain inside."
    ],
    tips: [
      "Do NOT stand in a doorway; modern doorways are no stronger than other parts of a house and do not protect from falling debris.",
      "Once shaking stops, use stairs instead of elevators to evacuate."
    ],
    icon: "Sparkles"
  },
  {
    id: "fa_fire",
    title: "Fire Safety & Escape",
    category: "Disaster Survival",
    steps: [
      "Get out of the building as quickly and safely as possible. Cry 'Fire!' to warn others.",
      "Stay low to the floor. Smoke rises, carrying heat and toxic gases; crawl underneath the smoke layer.",
      "Test doors before opening: Touch the back of your hand to the door, knob, and frame. If hot, do NOT open; use an alternate exit.",
      "If your clothes catch fire: STOP, DROP to the ground, and ROLL repeatedly until the flames are out.",
      "Once outside, stay out. Never go back inside a burning building for pets or belongings."
    ],
    tips: [
      "Cover your nose and mouth with a wet cloth to filter toxic smoke particles if possible.",
      "Set up a family meeting location outside, well away from the house."
    ],
    icon: "Flame"
  }
];
