// Frequencies are part of the model, never used as output counts.
function expand(pairs){return pairs.flatMap(([score,n])=>Array(n).fill(score))}
export const stories=[
  {
    version:2,id:'assembly',art:'assembly',category:'Governance',title:'Who gets a seat\nat the table?',
    deck:'When a cooperative lowers its voting threshold, who gains a voice? Change the rule and follow the evidence.',
    author:'Mara Ellis',unit:'tokens',noun:'members',label:'Voting threshold',
    rule:{min:10,max:200,step:10,baseline:100,initial:50},
    fixture:{label:'Cedar Assembly · membership roll',scores:expand([[5,12],[10,18],[20,16],[30,22],[40,16],[50,24],[60,10],[70,8],[80,12],[90,6],[100,20],[110,10],[120,12],[130,6],[150,14],[160,10],[180,8],[200,10],[250,6]])},
    sections:[
      {heading:'The voting line',body:'The Cedar Assembly has {{population}} members. Under its original rule, only those holding at least {{oldRule}} tokens could vote. That left {{baseline}} members with a say in the decisions that shaped their cooperative.\n\nAt a threshold of {{rule}} tokens, {{eligible}} members qualify. That’s {{share}} of the assembly.',figure:'dots'},
      {heading:'Who moves across the line?',body:'It’s the members close to the cutoff whose status can change. Holders exactly on the line are included. In this run, {{gained}} members gain a vote and {{lost}} lose one.\n\nThe rule decides who enters the room. Once inside, a member with a large balance has the same vote as anyone else.',figure:'bars'},
      {heading:'A voice is not a vote cast',body:'Eligibility can only tell us so much. There are still {{excluded}} members outside the electorate, and a seat at the table is no guarantee that anyone will turn up.\n\nThe model holds every balance still. It cannot tell us who would save, sell or pool their tokens if the cooperative changed the rules tomorrow.',figure:'none'}
    ]
  },
  {
    version:2,id:'harbor',art:'beacon',category:'Mutual aid',title:'Who keeps the\nlights on?',
    deck:'At a volunteer harbor, night shifts earn access to a repair fund. See which crews qualify when the rota changes.',
    author:'Theo Bell',unit:'shifts',noun:'crews',label:'Night shifts required',
    rule:{min:1,max:12,step:1,baseline:4,initial:7},
    fixture:{label:'North Jetty · winter rota',scores:expand([[0,5],[1,13],[2,14],[3,20],[4,32],[5,15],[6,17],[7,19],[8,9],[9,11],[10,9],[11,10],[12,6]])},
    sections:[
      {heading:'A darker winter',body:'The lantern at North Jetty runs on volunteer labor. Of the {{population}} crews on the register, {{baseline}} covered the original minimum of {{oldRule}} shifts. Their reward was the right to request help with repairs.\n\nSet the requirement to {{rule}} shifts and the register holds {{eligible}} eligible crews.',figure:'dots'},
      {heading:'A quiet cost',body:'The new line admits {{gained}} previously excluded crews and shuts out {{lost}}. A stricter rota may look fair to regulars, but a shortfall of a single night has the same consequence as never taking a shift.',figure:'bars'},
      {heading:'Beyond the lantern',body:'The fund is open to {{share}} of crews in this scenario. That says nothing about which boats need repairs. These synthetic logs count nights on duty, with no adjustment for crew size, illness or bad weather.',figure:'none'}
    ]
  },
  {
    version:2,id:'mill',art:'mill',category:'Commons',title:'A share of\nthe wind',
    deck:'A village mill trades volunteer hours for milling time. What happens when the work requirement falls?',
    author:'Iris Park',unit:'hours',noun:'households',label:'Service hours required',
    rule:{min:2,max:40,step:2,baseline:24,initial:12},
    fixture:{label:'West Fen · service ledger',scores:expand([[0,12],[2,25],[4,32],[6,24],[8,30],[10,20],[12,41],[14,30],[16,36],[18,16],[20,42],[22,20],[24,48],[26,18],[28,12],[30,24],[32,20],[34,8],[36,16],[38,6],[40,18],[42,14]])},
    sections:[
      {heading:'Counting the hours',body:'The mill sets aside time for households that help maintain it. The old rule required {{oldRule}} hours of service. That gave {{baseline}} of {{population}} households access to the mill.\n\nAt {{rule}} hours the list reaches {{eligible}} households. Each dot below represents a home in the village.',figure:'dots'},
      {heading:'Time and access',body:'With the same service ledger, {{gained}} households join the list and {{lost}} leave it. The result depends on how many neighbors are clustered around the cutoff.',figure:'bars'},
      {heading:'The queue remains',body:'While {{share}} of households qualify, {{excluded}} remain outside the scheme. Our model counts access, not the weight of grain milled. It assumes no household can transfer hours, and makes no prediction about waiting times.',figure:'none'}
    ]
  }
]
