/* ============================================================================
   NOWHERE LINE — 10-QUEST PROGRESSION, INTERIORS & WARDROBE MISSION ENGINE
   ============================================================================ */

export const QUEST_DEFS = {
  'first-commute': {
    id: 'first-commute',
    title: 'First Commute',
    reward: 150,
    stationId: 'hit-avenue',
    steps: {
      offer: 'Talk to Elena at Hit Avenue',
      validate: 'Validate your pass at the Hit Avenue Ticket Validator',
      ride: 'Board Nowhere Transportation 2066A and arrive at Dream Alley'
    }
  },
  'lost-vinyl': {
    id: 'lost-vinyl',
    title: 'The Lost Vinyl',
    reward: 250,
    stationId: 'dream-alley',
    steps: {
      offer: 'Talk to Marcus at Dream Alley',
      collect: 'Retrieve Marcus’s vinyl crate on the Harbor Pier boardwalk',
      return: 'Return the vinyl crate to Marcus at Dream Alley'
    }
  },
  'downtown-espresso': {
    id: 'downtown-espresso',
    title: 'Downtown Espresso Run',
    reward: 300,
    stationId: 'downtown-central',
    steps: {
      offer: 'Meet Priya by the Downtown Central Fountain Plaza',
      collect: 'Pick up the espresso order outside Apex Coffee on Nowhere Blvd',
      return: 'Deliver the hot espresso to Priya at the Fountain Plaza'
    }
  },
  'rare-edition': {
    id: 'rare-edition',
    title: 'Rare First Edition',
    reward: 300,
    stationId: 'downtown-central',
    steps: {
      offer: 'Enter Nowhere Books & Vinyl on Nowhere Blvd and talk to Arthur',
      collect: 'Walk inside Apex Coffee Roasters and speak with Barista Nora',
      return: 'Return the brass bookmark to Arthur inside Nowhere Books'
    }
  },
  'city-insider': {
    id: 'city-insider',
    title: 'Downtown Building Sweep',
    reward: 500,
    stationId: 'downtown-central',
    steps: {
      offer: 'Enter Metro Bank Lobby on Nowhere Blvd and talk to Chief Reyes',
      collect: 'Walk inside Apex Coffee, Nowhere Books, and Transit HQ',
      return: 'Report back to Chief Reyes inside Metro Bank Lobby'
    }
  },
  'fresh-fit': {
    id: 'fresh-fit',
    title: 'Fresh Fit on Nowhere Blvd',
    reward: 250,
    stationId: 'midtown-plaza',
    steps: {
      offer: 'Enter Nowhere Style Boutique in Midtown and talk to Stylist Sasha',
      collect: 'Open the Wardrobe (U) and apply a custom outfit',
      return: 'Show Stylist Sasha your new outfit inside Nowhere Style Boutique'
    }
  },
  'clocktower-relay': {
    id: 'clocktower-relay',
    title: 'Clocktower Signal Relay',
    reward: 400,
    stationId: 'midtown-plaza',
    steps: {
      offer: 'Enter Transit HQ in Midtown and speak with Engineer Sofia',
      collect: 'Inspect the glowing Clocktower Relay at Amber Crossing (360m)',
      return: 'Report signal lock to Engineer Sofia inside Transit HQ'
    }
  },
  'express-operator': {
    id: 'express-operator',
    title: 'Midnight Express Operator',
    reward: 400,
    stationId: 'midtown-plaza',
    steps: {
      offer: 'Speak with Chief Dispatcher Vance at Midtown Plaza',
      drive: 'Drive 2066A manually (F), hit 50+ MPH north, and open doors at Pinecrest Ridge'
    }
  },
  'summit-beacon': {
    id: 'summit-beacon',
    title: 'Summit Signal Check',
    reward: 450,
    stationId: 'mountain-terrain',
    steps: {
      offer: 'Meet Dr. Chen on the Mountain Terrain platform',
      collect: 'Inspect the Alpine Weather Beacon at the north end of Mountain Terrain',
      return: 'Report the storm telemetry back to Dr. Chen'
    }
  },
  'full-line-explorer': {
    id: 'full-line-explorer',
    title: 'Full Line Explorer',
    reward: 600,
    stationId: 'hit-avenue',
    steps: {
      explore: 'Visit all 8 stations along the Nowhere Line'
    }
  },
  'jailbreak-escape': {
    id: 'jailbreak-escape',
    title: 'Jailbreak on East Ave',
    reward: 500,
    stationId: 'downtown-central',
    steps: {
      offer: 'Get arrested by a Fare Inspector or visit Nowhere County Jail',
      shiv: 'Search your cell bunk for a hidden metal tool (E) and talk to Vinnie',
      vent: 'Pry open the rear steel air-vent grate in Cell A (E) and slip behind the block',
      override: 'Reach the Guard Control Desk and flip the Sallyport Override Switch (E)',
      escape: 'Sprint out the unlocked Sallyport Exit Door onto East Avenue!'
    }
  },
  'vinnie-stash': {
    id: 'vinnie-stash',
    title: "Vinnie's Stash",
    reward: 450,
    stationId: 'amber-crossing',
    steps: {
      offer: 'Talk to Vinnie Salgado in Nowhere County Jail Cell B',
      collect: 'Retrieve Vinnie’s hidden stash box behind the Amber Crossing brick clocktower',
      return: 'Deliver Vinnie’s stash to Chief Reyes or return to Nowhere Park Court'
    }
  },
  'fare-evader': {
    id: 'fare-evader',
    title: "Fare Evader's Gambit",
    reward: 350,
    stationId: 'hit-avenue',
    steps: {
      offer: 'Outrun or defeat a Nowhere Line Fare Inspector without a validated pass'
    }
  },
  'king-of-court': {
    id: 'king-of-court',
    title: 'King of Nowhere Court',
    reward: 450,
    stationId: 'downtown-central',
    steps: {
      offer: 'Meet Devon Brooks at the Nowhere Park Basketball Court in Downtown City',
      collect: 'Win a Pickup Basketball match (First to 7) at Nowhere Park Court',
      return: 'Claim your streetball title with Devon Brooks on the court'
    }
  },
  'orchard-cider': {
    id: 'orchard-cider',
    title: 'Maple Orchard Cider Run',
    reward: 220,
    stationId: 'hit-avenue',
    steps: {
      offer: 'Visit Orchardist Ben at the Maple Orchard Cider Stand east of Hit Avenue',
      collect: 'Find the Golden Maple Cider Jug tucked deeper in the crimson orchard (East)',
      return: 'Return the Golden Maple Cider Jug to Orchardist Ben at the cider stand'
    }
  },
  'clocktower-chime': {
    id: 'clocktower-chime',
    title: 'The Stolen Brass Pendulum',
    reward: 260,
    stationId: 'amber-crossing',
    steps: {
      offer: 'Talk to Watchmaker Otto in the Valley Gazebo courtyard east of Amber Crossing',
      collect: 'Recover the Antique Brass Pendulum near the north edge of the Amber Crossing courtyard',
      return: 'Bring the Brass Pendulum back to Watchmaker Otto at the gazebo'
    }
  },
  'capybara-whisperer': {
    id: 'capybara-whisperer',
    title: "Uma's Capybara Sanctuary",
    reward: 420,
    stationId: 'dream-alley',
    steps: {
      offer: 'Meet Uma at the Capybara Sanctuary & Petting Zoo east of Dream Alley',
      collect: 'Pet 3 real-life capybaras in Uma’s sanctuary & grab the Fresh Yuzu Fruit Crate',
      return: 'Report back to Uma at the Capybara Sanctuary gate'
    }
  },
  'harbor-bottle': {
    id: 'harbor-bottle',
    title: 'Message in a Harbor Bottle',
    reward: 280,
    stationId: 'harbor-pier',
    steps: {
      offer: 'Speak with Captain Sal out on the wooden Harbor Pier boardwalk',
      collect: 'Retrieve the glowing Sea-Glass Bottle near the far end bollards of Harbor Pier',
      return: 'Bring the Sea-Glass Bottle coordinates back to Captain Sal'
    }
  },
  'pinecrest-ranger': {
    id: 'pinecrest-ranger',
    title: 'Lost Fire Lookout Radio',
    reward: 320,
    stationId: 'pinecrest-ridge',
    steps: {
      offer: 'Visit Ranger Priya by the campfire & Fire Lookout Cabin east of Pinecrest Ridge',
      collect: 'Recover the Emergency Trail Radio north of the Pinecrest Lookout clearing',
      return: 'Deliver the Trail Radio back to Ranger Priya by the campfire'
    }
  },
  'tunnel-survey': {
    id: 'tunnel-survey',
    title: 'Trans-Mountain Telemetry',
    reward: 360,
    stationId: 'northstar-gateway',
    steps: {
      offer: 'Meet Engineer Marcus Chen on Starlight Avenue outside Northstar Gateway',
      collect: 'Retrieve the Optical Fiber Sensor Core just outside the North Tunnel Portal (z=2972)',
      return: 'Bring the Telemetry Sensor Core back to Marcus Chen at Northstar Gateway'
    }
  },
  'midnight-ramen-token': {
    id: 'midnight-ramen-token',
    title: 'Neon High-Score Challenge',
    reward: 380,
    stationId: 'neon-arcade',
    steps: {
      offer: 'Meet Zoe Vega inside Northstar Tech Arcade off Starlight Avenue',
      collect: 'Pick up the Golden Arcade Token by the Starlight Holographic Spire plaza',
      return: 'Bring the Golden Arcade Token to Zoe Vega inside Northstar Tech Arcade'
    }
  },
  'aurora-loop-run': {
    id: 'aurora-loop-run',
    title: 'The Full Trans-Mountain Loop',
    reward: 520,
    stationId: 'aurora-terminus',
    steps: {
      offer: 'Talk to Captain Astrid Lind out on the illuminated Aurora Overlook Pier',
      collect: 'Collect the Aurora Compass Prism by the emerald beacon at the end of the pier',
      loop: 'Ride or drive Car 2066A north through the Loop Mountain Tunnel all the way back to Hit Avenue!'
    }
  },
  // === HIGH-STAKES MASTER-TIER MISSIONS (HARD CHALLENGES & MASSIVE CREDIT PAYOUTS) ===
  'iron-commuter-marathon': {
    id: 'iron-commuter-marathon',
    title: 'Grand Twin-City Iron Marathon [HARD]',
    reward: 950,
    stationId: 'aurora-terminus',
    steps: {
      explore: 'Visit all 12 stations across both cities AND push Train 2066A past 75 MPH in manual drive!'
    }
  },
  'high-roller-mogul': {
    id: 'high-roller-mogul',
    title: 'High-Roller Building Mogul [HARD]',
    reward: 1100,
    stationId: 'downtown-central',
    steps: {
      explore: 'Enter and explore 12 different building interiors across Nowhere City & Northstar City!'
    }
  },
  'social-butterfly-pro': {
    id: 'social-butterfly-pro',
    title: 'Twin-City Syndicate Network [HARD]',
    reward: 1250,
    stationId: 'midtown-plaza',
    steps: {
      explore: 'Talk to 12 different named NPCs or city car drivers across Nowhere City & Northstar City!'
    }
  },
  'streetball-dynasty': {
    id: 'streetball-dynasty',
    title: 'Undisputed Court Dynasty [HARD]',
    reward: 1400,
    stationId: 'downtown-central',
    steps: {
      explore: 'Win 3 full pickup basketball games at Nowhere Park Court!'
    }
  },
  'outlaw-most-wanted': {
    id: 'outlaw-most-wanted',
    title: 'Most Wanted: Triple Escape [HARD]',
    reward: 1600,
    stationId: 'downtown-central',
    steps: {
      explore: 'Evade or defeat 3 Train Inspectors in live chases or street brawls!'
    }
  },
  'nowhere-legend': {
    id: 'nowhere-legend',
    title: 'Nowhere Line Grandmaster [MASTER]',
    reward: 2200,
    stationId: 'hit-avenue',
    steps: {
      explore: 'Complete 15 quests across both cities to claim the 24K Sovereign Gold Crown & +2,200 CR!'
    }
  },
  'capybara-billionaire': {
    id: 'capybara-billionaire',
    title: 'Sanctuary Patron & Herd Master [INSANE]',
    reward: 2500,
    stationId: 'dream-alley',
    steps: {
      explore: 'Pet all 6 capybaras at Dream Alley Sanctuary AND explore 10 different buildings to unlock Uma!'
    }
  },
  'street-king-gauntlet': {
    id: 'street-king-gauntlet',
    title: 'Court & Outlaw Gauntlet [INSANE]',
    reward: 2800,
    stationId: 'downtown-central',
    steps: {
      explore: 'Win 5 pickup basketball games AND evade or defeat 5 Train Inspectors to unlock Dante!'
    }
  },
  'phantom-2066-trial': {
    id: 'phantom-2066-trial',
    title: 'Trial of the Phantom Conductor [INSANE]',
    reward: 3500,
    stationId: 'aurora-terminus',
    steps: {
      explore: 'Visit 12 stations, explore 15 interiors, talk to 14 NPCs, hit 75 MPH & complete 18 quests to unlock Phantom 2066!'
    }
  }
};

export class QuestManager {
  constructor(questProps, onNotify) {
    this.questProps = questProps;
    this.onNotify = onNotify;
    this.credits = 0;
    this.visitedStations = new Set(['hit-avenue']);
    this.visitedInteriors = new Set();
    this.talkedNpcs = new Set();
    this.pettedCapybaras = new Set();
    this.collectedYuzuCrate = false;
    this.hit50Mph = false;
    this.hit75Mph = false;
    this.hoopsWins = 0;
    this.inspectorEscapes = 0;

    this.state = {
      'first-commute': { status: 'available', stage: 'offer' },
      'lost-vinyl': { status: 'available', stage: 'offer' },
      'downtown-espresso': { status: 'available', stage: 'offer' },
      'rare-edition': { status: 'available', stage: 'offer' },
      'city-insider': { status: 'available', stage: 'offer' },
      'fresh-fit': { status: 'available', stage: 'offer' },
      'clocktower-relay': { status: 'available', stage: 'offer' },
      'express-operator': { status: 'available', stage: 'offer' },
      'summit-beacon': { status: 'available', stage: 'offer' },
      'full-line-explorer': { status: 'active', stage: 'explore' },
      'jailbreak-escape': { status: 'available', stage: 'offer' },
      'vinnie-stash': { status: 'available', stage: 'offer' },
      'fare-evader': { status: 'active', stage: 'offer' },
      'king-of-court': { status: 'available', stage: 'offer' },
      'orchard-cider': { status: 'available', stage: 'offer' },
      'clocktower-chime': { status: 'available', stage: 'offer' },
      'capybara-whisperer': { status: 'available', stage: 'offer' },
      'harbor-bottle': { status: 'available', stage: 'offer' },
      'pinecrest-ranger': { status: 'available', stage: 'offer' },
      'tunnel-survey': { status: 'available', stage: 'offer' },
      'midnight-ramen-token': { status: 'available', stage: 'offer' },
      'aurora-loop-run': { status: 'available', stage: 'offer' },
      'iron-commuter-marathon': { status: 'active', stage: 'explore' },
      'high-roller-mogul': { status: 'active', stage: 'explore' },
      'social-butterfly-pro': { status: 'active', stage: 'explore' },
      'streetball-dynasty': { status: 'active', stage: 'explore' },
      'outlaw-most-wanted': { status: 'active', stage: 'explore' },
      'nowhere-legend': { status: 'active', stage: 'explore' },
      'capybara-billionaire': { status: 'active', stage: 'explore' },
      'street-king-gauntlet': { status: 'active', stage: 'explore' },
      'phantom-2066-trial': { status: 'active', stage: 'explore' }
    };

    this.trackedId = 'first-commute';
    this._syncProps();
  }

  _syncProps() {
    const sync = (propId, qId) => {
      if (!this.questProps[propId]) return;
      const q = this.state[qId];
      this.questProps[propId].visible = q.status === 'active' && q.stage === 'collect';
    };
    sync('vinyl-crate', 'lost-vinyl');
    sync('coffee-order', 'downtown-espresso');
    sync('alpine-beacon', 'summit-beacon');
    sync('clocktower-relay', 'clocktower-relay');
    sync('vinnie-stash', 'vinnie-stash');
    sync('orchard-cider', 'orchard-cider');
    sync('brass-pendulum', 'clocktower-chime');
    sync('harbor-bottle', 'harbor-bottle');
    sync('ranger-radio', 'pinecrest-ranger');
    sync('tunnel-sensor', 'tunnel-survey');
    sync('arcade-token', 'midnight-ramen-token');
    sync('aurora-prism', 'aurora-loop-run');
    if (this.questProps['yuzu-crate']) {
      const cq = this.state['capybara-whisperer'];
      this.questProps['yuzu-crate'].visible = cq.status === 'active' && cq.stage === 'collect' && !this.collectedYuzuCrate;
    }
  }

  _checkMasterQuests() {
    if (this.visitedStations.size >= 12 && this.hit75Mph && this.state['iron-commuter-marathon']?.status !== 'completed') {
      this._complete('iron-commuter-marathon');
    }
    if (this.visitedInteriors.size >= 12 && this.state['high-roller-mogul']?.status !== 'completed') {
      this._complete('high-roller-mogul');
    }
    if (this.talkedNpcs.size >= 12 && this.state['social-butterfly-pro']?.status !== 'completed') {
      this._complete('social-butterfly-pro');
    }
    if (this.hoopsWins >= 3 && this.state['streetball-dynasty']?.status !== 'completed') {
      this._complete('streetball-dynasty');
    }
    if (this.inspectorEscapes >= 3 && this.state['outlaw-most-wanted']?.status !== 'completed') {
      this._complete('outlaw-most-wanted');
    }
    const doneWithoutLegend = Object.entries(this.state).filter(([k, v]) => k !== 'nowhere-legend' && k !== 'phantom-2066-trial' && v.status === 'completed').length;
    if (doneWithoutLegend >= 15 && this.state['nowhere-legend']?.status !== 'completed') {
      this._complete('nowhere-legend');
    }
    if (this.pettedCapybaras.size >= 6 && this.visitedInteriors.size >= 10 && this.state['capybara-billionaire']?.status !== 'completed') {
      this._complete('capybara-billionaire');
    }
    if (this.hoopsWins >= 5 && this.inspectorEscapes >= 5 && this.state['street-king-gauntlet']?.status !== 'completed') {
      this._complete('street-king-gauntlet');
    }
    const doneForPhantom = Object.entries(this.state).filter(([k, v]) => k !== 'phantom-2066-trial' && v.status === 'completed').length;
    if (
      this.visitedStations.size >= 12
      && this.visitedInteriors.size >= 15
      && this.talkedNpcs.size >= 14
      && this.hit75Mph
      && doneForPhantom >= 18
      && this.state['phantom-2066-trial']?.status !== 'completed'
    ) {
      this._complete('phantom-2066-trial');
    }
  }

  _complete(id) {
    const q = this.state[id];
    if (!q || q.status === 'completed') return;
    q.status = 'completed';
    q.stage = 'done';
    const def = QUEST_DEFS[id];
    this.credits += def.reward;
    this._syncProps();

    if (id !== 'nowhere-legend') this._checkMasterQuests();

    const order = Object.keys(QUEST_DEFS);
    const next = order.find((qid) => this.state[qid].status !== 'completed');
    this.trackedId = next || 'full-line-explorer';

    if (this.onNotify) this.onNotify(`QUEST COMPLETE: ${def.title} (+${def.reward} CR)`);
  }

  acceptQuest(id, passAlreadyValidated = false) {
    const q = this.state[id];
    if (!q || q.status !== 'available') return;
    q.status = 'active';
    if (id === 'first-commute') q.stage = passAlreadyValidated ? 'ride' : 'validate';
    else if (id === 'express-operator') { q.stage = 'drive'; this.hit50Mph = false; }
    else if (id === 'city-insider') {
      q.stage = this._checkSweepComplete() ? 'return' : 'collect';
    } else {
      q.stage = 'collect';
    }
    this.trackedId = id;
    this._syncProps();
    if (this.onNotify) this.onNotify(`QUEST STARTED: ${QUEST_DEFS[id].title}`);
  }

  _checkSweepComplete() {
    return this.visitedInteriors.has('coffee') && this.visitedInteriors.has('books') && this.visitedInteriors.has('hq');
  }

  onEnterInterior(interiorId) {
    this.visitedInteriors.add(interiorId);
    const q = this.state['city-insider'];
    if (q.status === 'active' && q.stage === 'collect' && this._checkSweepComplete()) {
      q.stage = 'return';
      if (this.onNotify) this.onNotify('All 3 downtown lobbies logged! Return to Chief Reyes inside Metro Bank.');
    }
    this._checkMasterQuests();
  }

  onCustomizeOutfit() {
    const q = this.state['fresh-fit'];
    if (q.status === 'active' && q.stage === 'collect') {
      q.stage = 'return';
      if (this.onNotify) this.onNotify('Fresh custom fit equipped! Show Stylist Sasha inside Nowhere Style Boutique.');
    }
  }

  onValidatePass() {
    const q = this.state['first-commute'];
    if (q.status === 'active' && q.stage === 'validate') {
      q.stage = 'ride';
      if (this.onNotify) this.onNotify('Pass validated! Step aboard Nowhere Transportation 2066A and ride north to Dream Alley.');
    }
  }

  onArrestedInJail() {
    const q = this.state['jailbreak-escape'];
    if (q.status !== 'completed') {
      q.status = 'active';
      q.stage = 'shiv';
      this.trackedId = 'jailbreak-escape';
      if (this.onNotify) this.onNotify('ARRESTED — Escape Nowhere County Jail! Check your cell bunk (E) or talk to Vinnie.');
    }
  }

  onJailStage(stage) {
    const q = this.state['jailbreak-escape'];
    if (q.status !== 'active') return;
    if (stage === 'escaped') {
      this._complete('jailbreak-escape');
      return;
    }
    q.stage = stage;
  }

  onEvadeOrBeatInspector() {
    this.inspectorEscapes += 1;
    const q = this.state['fare-evader'];
    if (q.status !== 'completed') {
      this._complete('fare-evader');
    }
    this._checkMasterQuests();
  }

  onWinPickupBasketball() {
    this.hoopsWins += 1;
    const q = this.state['king-of-court'];
    if (q.status === 'available') q.status = 'active';
    if (q.status === 'active') {
      this._complete('king-of-court');
    }
    this._checkMasterQuests();
  }

  onPetCapybara(capyId, capyName) {
    this.pettedCapybaras.add(capyId);
    this._checkMasterQuests();
    const cq = this.state['capybara-whisperer'];
    if (cq && cq.status === 'active' && cq.stage === 'collect') {
      if (this.pettedCapybaras.size >= 3 && this.collectedYuzuCrate) {
        cq.stage = 'return';
        this._syncProps();
        if (this.onNotify) this.onNotify(`You befriended ${capyName} and gathered the yuzu crate! Return to Uma at the gate.`);
      } else if (this.pettedCapybaras.size >= 3 && !this.collectedYuzuCrate) {
        if (this.onNotify) this.onNotify(`3+ capybaras befriended! Now grab the Fresh Yuzu Fruit Crate by the watermelon trough.`);
      }
    }
  }

  onCollectProp(propId) {
    if (propId === 'vinyl-crate' && this.state['lost-vinyl'].status === 'active') {
      this.state['lost-vinyl'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Picked up Marcus’s Rare Vinyl Crate! Return it to Marcus at Dream Alley.');
      return true;
    }
    if (propId === 'coffee-order' && this.state['downtown-espresso'].status === 'active') {
      this.state['downtown-espresso'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Picked up Hot Apex Espresso! Deliver it to Priya at the Central Fountain.');
      return true;
    }
    if (propId === 'alpine-beacon' && this.state['summit-beacon'].status === 'active') {
      this.state['summit-beacon'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Downloaded Storm Barometer Log! Report back to Dr. Chen on the platform.');
      return true;
    }
    if (propId === 'clocktower-relay' && this.state['clocktower-relay'].status === 'active') {
      this.state['clocktower-relay'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Clocktower Relay reset! Return to Engineer Sofia inside Transit HQ.');
      return true;
    }
    if (propId === 'vinnie-stash' && this.state['vinnie-stash'].status === 'active') {
      this._complete('vinnie-stash');
      return true;
    }
    if (propId === 'orchard-cider' && this.state['orchard-cider'].status === 'active') {
      this.state['orchard-cider'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Found the Golden Maple Cider Jug! Return it to Orchardist Ben at the stand.');
      return true;
    }
    if (propId === 'brass-pendulum' && this.state['clocktower-chime'].status === 'active') {
      this.state['clocktower-chime'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Recovered the Antique Brass Pendulum! Bring it back to Watchmaker Otto.');
      return true;
    }
    if (propId === 'yuzu-crate' && this.state['capybara-whisperer'].status === 'active') {
      this.collectedYuzuCrate = true;
      if (this.pettedCapybaras.size >= 3) {
        this.state['capybara-whisperer'].stage = 'return';
        if (this.onNotify) this.onNotify('Picked up the Fresh Yuzu Crate & befriended the herd! Return to Uma at the gate.');
      } else {
        if (this.onNotify) this.onNotify(`Picked up Fresh Yuzu Crate! Now pet ${3 - this.pettedCapybaras.size} more capybara(s) in the sanctuary.`);
      }
      this._syncProps();
      return true;
    }
    if (propId === 'harbor-bottle' && this.state['harbor-bottle'].status === 'active') {
      this.state['harbor-bottle'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Retrieved the Sea-Glass Bottle! Bring the coordinates back to Captain Sal.');
      return true;
    }
    if (propId === 'ranger-radio' && this.state['pinecrest-ranger'].status === 'active') {
      this.state['pinecrest-ranger'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Recovered the Emergency Trail Radio! Return to Ranger Priya by the campfire.');
      return true;
    }
    if (propId === 'tunnel-sensor' && this.state['tunnel-survey'].status === 'active') {
      this.state['tunnel-survey'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Collected the Optical Fiber Sensor Core! Deliver it to Marcus Chen at Northstar Gateway.');
      return true;
    }
    if (propId === 'arcade-token' && this.state['midnight-ramen-token'].status === 'active') {
      this.state['midnight-ramen-token'].stage = 'return';
      this._syncProps();
      if (this.onNotify) this.onNotify('Grabbed the Golden Arcade Token! Bring it to Zoe Vega inside Northstar Tech Arcade.');
      return true;
    }
    if (propId === 'aurora-prism' && this.state['aurora-loop-run'].status === 'active') {
      this.state['aurora-loop-run'].stage = 'loop';
      this._syncProps();
      if (this.onNotify) this.onNotify('Aurora Compass Prism secured! Now drive or ride 2066A north through the Loop Tunnel back to Hit Avenue!');
      return true;
    }
    return false;
  }

  onTalkToPerson(personId) {
    if (!personId) return;
    if (!this.talkedNpcs.has(personId)) {
      this.talkedNpcs.add(personId);
      this._checkMasterQuests();
    }
  }

  onTalkToNamedNpc(npc, passValidated) {
    if (npc && npc.id) {
      this.onTalkToPerson(npc.id);
    }
    // Special interaction: Barista Nora hands over the Brass Bookmark for Arthur's quest!
    if (npc.id === 'nora') {
      const rq = this.state['rare-edition'];
      if (rq.status === 'active' && rq.stage === 'collect') {
        rq.stage = 'return';
        if (this.onNotify) this.onNotify('Received Arthur’s Brass Bookmark from Nora! Return to Nowhere Books.');
        return {
          text: 'Oh! Arthur sent you? Yes, a reader left this engraved brass bookmark on the espresso bar this morning. Take it straight back down the block to Nowhere Books for him!',
          hint: 'Return to Nowhere Books & Vinyl and speak with Arthur.',
          actionLabel: null,
          onAction: null
        };
      }
      return { text: npc.lines.default, hint: null, actionLabel: null, onAction: null };
    }

    const id = npc.questId;
    const q = this.state[id];
    if (!q) return { text: (npc.lines && (npc.lines.offer || npc.lines.default)) || 'Enjoy the Nowhere Line.', hint: null, actionLabel: null, onAction: null };

    if (q.status === 'available') {
      return {
        text: npc.lines.offer,
        hint: npc.lines.hint || null,
        actionLabel: `Accept Quest (+${QUEST_DEFS[id].reward} CR)`,
        onAction: () => this.acceptQuest(id, passValidated)
      };
    }
    if (q.status === 'active' && q.stage === 'return') {
      return {
        text: npc.lines.ready || npc.lines.done,
        hint: null,
        actionLabel: `Complete Quest (+${QUEST_DEFS[id].reward} CR)`,
        onAction: () => this._complete(id)
      };
    }
    if (q.status === 'active') {
      this.trackedId = id;
      return { text: npc.lines.active, hint: npc.lines.hint || null, actionLabel: null, onAction: null };
    }
    return { text: npc.lines.done, hint: null, actionLabel: null, onAction: null };
  }

  update(playerPos, nearestStation, train, inInterior) {
    if (!inInterior && Math.abs(playerPos.z - nearestStation.z) < 42) {
      if (!this.visitedStations.has(nearestStation.id)) {
        this.visitedStations.add(nearestStation.id);
        if (this.visitedStations.size >= 12) this._complete('full-line-explorer');
        this._checkMasterQuests();
      }
    }
    if (train.manualDrive && Math.abs(train.getSpeedMph()) >= 75 && !this.hit75Mph) {
      this.hit75Mph = true;
      if (this.onNotify) this.onNotify('75 MPH Express Milestone reached for Grand Twin-City Iron Marathon!');
      this._checkMasterQuests();
    }

    const q1 = this.state['first-commute'];
    if (!inInterior && q1.status === 'active' && q1.stage === 'ride' && Math.abs(playerPos.z - 720) < 38) {
      this._complete('first-commute');
    }

    const qLoop = this.state['aurora-loop-run'];
    if (!inInterior && qLoop.status === 'active' && qLoop.stage === 'loop' && Math.abs(playerPos.z) < 42) {
      this._complete('aurora-loop-run');
    }

    const q4 = this.state['express-operator'];
    if (q4.status === 'active' && q4.stage === 'drive') {
      if (train.manualDrive && Math.abs(train.getSpeedMph()) >= 50 && !this.hit50Mph) {
        this.hit50Mph = true;
        if (this.onNotify) this.onNotify('50 MPH achieved! Now bring 2066A to a stop at Pinecrest Ridge and open doors (O).');
      }
      if (this.hit50Mph && Math.abs(train.z - 2160) < 24 && Math.abs(train.velocity) < 0.8 && train.doorsOpen) {
        this._complete('express-operator');
      }
    }
  }

  getActiveWaypoint() {
    const id = this.trackedId;
    const q = this.state[id];
    if (!q || q.status === 'completed') return null;

    if (id === 'first-commute') {
      if (q.stage === 'offer') return { x: 3.8, z: -15.5, stationId: 'hit-avenue' };
      if (q.stage === 'validate') return { x: 4.3, z: -18, stationId: 'hit-avenue' };
      return { x: 0, z: 720, stationId: 'dream-alley' };
    }
    if (id === 'lost-vinyl') {
      if (q.stage === 'collect') return { x: 15.5, z: 1084, stationId: 'harbor-pier' };
      return { x: -3.7, z: 714, stationId: 'dream-alley' };
    }
    if (id === 'downtown-espresso') {
      if (q.stage === 'collect') return { x: 35.4, z: 1414, stationId: 'downtown-central' };
      return { x: 42.5, z: 1485, stationId: 'downtown-central' };
    }
    if (id === 'rare-edition') {
      if (q.stage === 'collect') return { x: 35.8, z: 1412, stationId: 'downtown-central' };
      return { x: 35.2, z: 1546, stationId: 'downtown-central' };
    }
    if (id === 'city-insider') {
      return { x: 35.2, z: 1660, stationId: 'downtown-central' };
    }
    if (id === 'fresh-fit') {
      return { x: 35.2, z: 1842, stationId: 'midtown-plaza' };
    }
    if (id === 'clocktower-relay') {
      if (q.stage === 'collect') return { x: -9.5, z: 360, stationId: 'amber-crossing' };
      return { x: 35.2, z: 1762, stationId: 'midtown-plaza' };
    }
    if (id === 'express-operator') {
      if (q.stage === 'offer') return { x: -3.8, z: 1796, stationId: 'midtown-plaza' };
      return { x: 0, z: 2160, stationId: 'pinecrest-ridge' };
    }
    if (id === 'summit-beacon') {
      if (q.stage === 'collect') return { x: -3.8, z: 2549, stationId: 'mountain-terrain' };
      return { x: -3.5, z: 2514, stationId: 'mountain-terrain' };
    }
    if (id === 'jailbreak-escape') {
      return { x: 88, z: 1365, stationId: 'downtown-central' };
    }
    if (id === 'vinnie-stash') {
      if (q.stage === 'collect') return { x: -18.5, z: 366, stationId: 'amber-crossing' };
      return { x: 88, z: 1365, stationId: 'downtown-central' };
    }
    if (id === 'king-of-court') {
      return { x: 49, z: 1368, stationId: 'downtown-central' };
    }
    if (id === 'orchard-cider') {
      return q.stage === 'collect' ? { x: 34.5, z: 14.0, stationId: 'hit-avenue' } : { x: 24, z: -3.2, stationId: 'hit-avenue' };
    }
    if (id === 'clocktower-chime') {
      return q.stage === 'collect' ? { x: 32.5, z: 376.0, stationId: 'amber-crossing' } : { x: 25, z: 360, stationId: 'amber-crossing' };
    }
    if (id === 'capybara-whisperer') {
      return q.stage === 'collect' ? { x: 25, z: 720, stationId: 'dream-alley' } : { x: 15.2, z: 716.2, stationId: 'dream-alley' };
    }
    if (id === 'harbor-bottle') {
      return q.stage === 'collect' ? { x: 28.6, z: 1091.0, stationId: 'harbor-pier' } : { x: 19.5, z: 1078, stationId: 'harbor-pier' };
    }
    if (id === 'pinecrest-ranger') {
      return q.stage === 'collect' ? { x: 33.5, z: 2176.0, stationId: 'pinecrest-ridge' } : { x: 21.5, z: 2161, stationId: 'pinecrest-ridge' };
    }
    if (id === 'tunnel-survey') {
      return q.stage === 'collect' ? { x: 3.2, z: 2972.0, stationId: 'northstar-gateway' } : { x: 21.5, z: 3120, stationId: 'northstar-gateway' };
    }
    if (id === 'midnight-ramen-token') {
      return q.stage === 'collect' ? { x: 43.2, z: 3530.0, stationId: 'neon-arcade' } : { x: 35.2, z: 3504, stationId: 'neon-arcade' };
    }
    if (id === 'aurora-loop-run') {
      if (q.stage === 'collect') return { x: 31.8, z: 4203.0, stationId: 'aurora-terminus' };
      if (q.stage === 'loop') return { x: 0, z: 0, stationId: 'hit-avenue' };
      return { x: 26.5, z: 4200, stationId: 'aurora-terminus' };
    }
    return null;
  }

  getTrackerSummary() {
    const id = this.trackedId;
    const def = QUEST_DEFS[id];
    const q = this.state[id];
    const completedCount = Object.values(this.state).filter((s) => s.status === 'completed').length;

    let objective = def.steps[q.stage] || 'All quests complete! Explore the Nowhere Line freely.';
    if (id === 'full-line-explorer') {
      objective = `Visit all 12 stations (${this.visitedStations.size} / 12 discovered)`;
    } else if (id === 'iron-commuter-marathon') {
      objective = `12 stations (${this.visitedStations.size}/12) & hit 75 MPH (${this.hit75Mph ? 'Done' : '0/1'})`;
    } else if (id === 'high-roller-mogul') {
      objective = `Explore 12 different building interiors (${this.visitedInteriors.size} / 12)`;
    } else if (id === 'social-butterfly-pro') {
      objective = `Talk to 12 different NPCs or drivers (${this.talkedNpcs.size} / 12)`;
    } else if (id === 'streetball-dynasty') {
      objective = `Win 3 pickup basketball games (${this.hoopsWins} / 3)`;
    } else if (id === 'outlaw-most-wanted') {
      objective = `Evade or defeat 3 Train Inspectors (${this.inspectorEscapes} / 3)`;
    } else if (id === 'nowhere-legend') {
      const doneOther = Object.entries(this.state).filter(([k, v]) => k !== 'nowhere-legend' && k !== 'phantom-2066-trial' && v.status === 'completed').length;
      objective = `Complete 15 quests across both cities (${doneOther} / 15)`;
    } else if (id === 'capybara-billionaire') {
      objective = `Pet all 6 capybaras (${this.pettedCapybaras.size}/6) & explore 10 interiors (${this.visitedInteriors.size}/10)`;
    } else if (id === 'street-king-gauntlet') {
      objective = `Win 5 hoops games (${this.hoopsWins}/5) & beat/evade 5 Inspectors (${this.inspectorEscapes}/5)`;
    } else if (id === 'phantom-2066-trial') {
      const doneP = Object.entries(this.state).filter(([k, v]) => k !== 'phantom-2066-trial' && v.status === 'completed').length;
      objective = `12 stn (${this.visitedStations.size}/12), 15 bldg (${this.visitedInteriors.size}/15), 14 NPC (${this.talkedNpcs.size}/14), 18 quests (${doneP}/18)`;
    } else if (id === 'capybara-whisperer' && q.stage === 'collect') {
      const pCount = Math.min(3, this.pettedCapybaras.size);
      objective = `Pet 3 capybaras (${pCount}/3) & grab Yuzu Crate (${this.collectedYuzuCrate ? 'Done' : '0/1'})`;
    } else if (id === 'city-insider' && q.stage === 'collect') {
      const done = ['coffee', 'books', 'hq'].filter((k) => this.visitedInteriors.has(k)).length;
      objective = `Enter Apex Coffee, Nowhere Books & Transit HQ (${done}/3)`;
    } else if (id === 'express-operator' && q.stage === 'drive' && this.hit50Mph) {
      objective = 'Stop 2066A at Pinecrest Ridge and open doors (O)';
    }

    return {
      title: def.title,
      objective,
      credits: this.credits,
      completedCount,
      totalCount: Object.keys(QUEST_DEFS).length
    };
  }

  exportState() {
    return {
      credits: this.credits,
      trackedId: this.trackedId,
      hit50Mph: this.hit50Mph,
      hit75Mph: this.hit75Mph,
      hoopsWins: this.hoopsWins,
      inspectorEscapes: this.inspectorEscapes,
      visitedStations: Array.from(this.visitedStations),
      visitedInteriors: Array.from(this.visitedInteriors),
      talkedNpcs: Array.from(this.talkedNpcs),
      pettedCapybaras: Array.from(this.pettedCapybaras),
      collectedYuzuCrate: this.collectedYuzuCrate,
      state: JSON.parse(JSON.stringify(this.state))
    };
  }

  importState(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.credits === 'number') this.credits = data.credits;
    if (data.trackedId && QUEST_DEFS[data.trackedId]) this.trackedId = data.trackedId;
    if (typeof data.hit50Mph === 'boolean') this.hit50Mph = data.hit50Mph;
    if (typeof data.hit75Mph === 'boolean') this.hit75Mph = data.hit75Mph;
    if (typeof data.hoopsWins === 'number') this.hoopsWins = data.hoopsWins;
    if (typeof data.inspectorEscapes === 'number') this.inspectorEscapes = data.inspectorEscapes;
    if (Array.isArray(data.visitedStations)) this.visitedStations = new Set(data.visitedStations);
    if (Array.isArray(data.visitedInteriors)) this.visitedInteriors = new Set(data.visitedInteriors);
    if (Array.isArray(data.talkedNpcs)) this.talkedNpcs = new Set(data.talkedNpcs);
    if (Array.isArray(data.pettedCapybaras)) this.pettedCapybaras = new Set(data.pettedCapybaras);
    if (typeof data.collectedYuzuCrate === 'boolean') this.collectedYuzuCrate = data.collectedYuzuCrate;
    if (data.state && typeof data.state === 'object') {
      Object.keys(QUEST_DEFS).forEach((qid) => {
        if (data.state[qid] && data.state[qid].status && data.state[qid].stage) {
          this.state[qid] = { status: data.state[qid].status, stage: data.state[qid].stage };
        }
      });
    }
    this._syncProps();
  }
}
