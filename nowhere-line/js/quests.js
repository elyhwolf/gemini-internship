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
      ride: 'Board NJ Transit 2066A and arrive at Dream Alley'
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
  }
};

export class QuestManager {
  constructor(questProps, onNotify) {
    this.questProps = questProps;
    this.onNotify = onNotify;
    this.credits = 0;
    this.visitedStations = new Set(['hit-avenue']);
    this.visitedInteriors = new Set();
    this.hit50Mph = false;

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
      'king-of-court': { status: 'available', stage: 'offer' }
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
  }

  _complete(id) {
    const q = this.state[id];
    if (!q || q.status === 'completed') return;
    q.status = 'completed';
    q.stage = 'done';
    const def = QUEST_DEFS[id];
    this.credits += def.reward;
    this._syncProps();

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
      if (this.onNotify) this.onNotify('Pass validated! Step aboard NJ Transit 2066A and ride north to Dream Alley.');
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
    const q = this.state['fare-evader'];
    if (q.status !== 'completed') {
      this._complete('fare-evader');
    }
  }

  onWinPickupBasketball() {
    const q = this.state['king-of-court'];
    if (q.status === 'available') q.status = 'active';
    if (q.status === 'active') {
      this._complete('king-of-court');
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
    return false;
  }

  onTalkToNamedNpc(npc, passValidated) {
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
        if (this.visitedStations.size === 8) this._complete('full-line-explorer');
      }
    }

    const q1 = this.state['first-commute'];
    if (!inInterior && q1.status === 'active' && q1.stage === 'ride' && Math.abs(playerPos.z - 720) < 38) {
      this._complete('first-commute');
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
    return null;
  }

  getTrackerSummary() {
    const id = this.trackedId;
    const def = QUEST_DEFS[id];
    const q = this.state[id];
    const completedCount = Object.values(this.state).filter((s) => s.status === 'completed').length;

    let objective = def.steps[q.stage] || 'All quests complete! Explore the Nowhere Line freely.';
    if (id === 'full-line-explorer') {
      objective = `Visit all 8 stations (${this.visitedStations.size} / 8 discovered)`;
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
      visitedStations: Array.from(this.visitedStations),
      visitedInteriors: Array.from(this.visitedInteriors),
      state: JSON.parse(JSON.stringify(this.state))
    };
  }

  importState(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.credits === 'number') this.credits = data.credits;
    if (data.trackedId && QUEST_DEFS[data.trackedId]) this.trackedId = data.trackedId;
    if (typeof data.hit50Mph === 'boolean') this.hit50Mph = data.hit50Mph;
    if (Array.isArray(data.visitedStations)) this.visitedStations = new Set(data.visitedStations);
    if (Array.isArray(data.visitedInteriors)) this.visitedInteriors = new Set(data.visitedInteriors);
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
