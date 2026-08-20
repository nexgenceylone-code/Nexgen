export interface QueryMatrixItem {
  sector: string;
  subCategory: string;
  region: string;
  intent: string;
  keyword: string;
  commercialFamily: string;
  hsPrefix?: string;
}

export class GlobalQueryMatrix {
  private static commercialFamilies = [
    {
      family: 'Industrial Machinery',
      subCategories: [
        'CNC milling and lathe machinery',
        'automated packaging equipment',
        'food processing machinery',
        'tea processing machinery',
        'industrial air compressors',
        'plastic injection molding machines',
        'textile weaving & knitting machinery'
      ],
      hsPrefix: '84'
    },
    {
      family: 'Machinery Spare Parts',
      subCategories: [
        'hydraulic valves and pumps',
        'industrial mechanical seals',
        'heavy duty conveyor belts',
        'high precision ball bearings',
        'industrial gearboxes and reducers',
        'carbide cutting tools',
        'pneumatic cylinders & actuators'
      ],
      hsPrefix: '84'
    },
    {
      family: 'Agriculture & Agro-Commodities',
      subCategories: [
        'bulk Ceylon black tea Orthodox & CTC',
        'organic desiccated coconut high fat',
        'coco coir fiber pith blocks 5kg',
        'fresh green Cavendish bananas FCL',
        'raw cashew nuts in shell',
        'natural bee honey bulk drums'
      ],
      hsPrefix: '09'
    },
    {
      family: 'Food Ingredients',
      subCategories: [
        'Ceylon cinnamon bark oil pure',
        'black pepper oleoresin food grade',
        'virgin cold pressed coconut oil',
        'natural food colorings & extracts',
        'cardamom essential oil bulk',
        'tapioca starch food grade 25kg bags'
      ],
      hsPrefix: '33'
    },
    {
      family: 'Spices & Herbs',
      subCategories: [
        'Ceylon Alba & C5 grade cinnamon quills',
        'hand-picked cloves bulk export',
        'whole black pepper 550g/l density',
        'nutmeg with shell and mace',
        'turmeric fingers high curcumin 5%',
        'dried ginger flakes whole'
      ],
      hsPrefix: '09'
    },
    {
      family: 'Packaging Materials',
      subCategories: [
        'corrugated 5-ply shipping boxes',
        'biodegradable PLA food containers',
        'food grade flexible aluminum foil pouches',
        'PP woven sacks for grains 50kg',
        'glass bottles for beverages 330ml',
        'shrink wrap stretch film rolls'
      ],
      hsPrefix: '39'
    },
    {
      family: 'Renewable Energy Equipment',
      subCategories: [
        'Tier 1 monocrystalline solar PV panels 550W',
        'commercial solar string inverters 100kW',
        'biomass wood pellets bulk ENplus A1',
        'lithium LiFePO4 battery storage racks 48V',
        'solar aluminum mounting rails & clamps'
      ],
      hsPrefix: '85'
    },
    {
      family: 'Construction Materials',
      subCategories: [
        'ordinary Portland cement grade 42.5N',
        'deformed structural steel rebar ASTM A615',
        'vitrified porcelain floor tiles 600x600',
        'tempered architectural float glass 10mm',
        'galvanized steel coils GI DX51D',
        'commercial sanitary ceramic ware'
      ],
      hsPrefix: '72'
    },
    {
      family: 'Raw Materials & Minerals',
      subCategories: [
        'natural rubber ribbed smoked sheet RSS3',
        'high ammonia centrifuged latex 60% DRC',
        'activated carbon coconut shell high CTC',
        'ilmenite and rutile mineral sands',
        'silica quartz lumps 99.5% purity'
      ],
      hsPrefix: '40'
    },
    {
      family: 'Logistics & Supply Chain Services',
      subCategories: [
        'ocean freight 40ft High Cube FCL shipping',
        'reefer refrigerated container freight',
        'air freight cargo consolidation services',
        'bonded customs warehousing & 3PL logistics',
        'bulk vessel chartering dry bulk'
      ],
      hsPrefix: '99'
    },
    {
      family: 'B2B Services & Trade Facilitation',
      subCategories: [
        'pre-shipment quality inspection & testing',
        'ISO 22000 / HACCP food safety audit',
        'customs clearance brokerage & tariff advisory',
        'international trade contract legal escrow',
        'marine cargo insurance underwriting'
      ],
      hsPrefix: '99'
    },
    {
      family: 'Technology Procurement',
      subCategories: [
        'industrial IoT sensor gateways LoRaWAN',
        'optical color sorter machines for grains',
        'RFID warehouse inventory tracking tags',
        'commercial thermal label barcode printers',
        'programmable logic controllers PLC modules'
      ],
      hsPrefix: '85'
    },
    {
      family: 'Manufacturing Inputs',
      subCategories: [
        'spun polyester sewing yarn 20/2 40/2',
        'virgin polypropylene PP resin granules',
        'aluminum extrusion profiles 6063 T5',
        'epoxy powder coating thermoset paint',
        'high density polyethylene HDPE film grade'
      ],
      hsPrefix: '39'
    }
  ];

  private static regions = [
    'Middle East (UAE, Saudi Arabia, Qatar)',
    'Asia-Pacific (Singapore, Australia, Japan, Malaysia)',
    'Europe (Germany, UK, Netherlands, France, Italy)',
    'North America (USA, Canada)',
    'South Asia & India',
    'Africa (South Africa, Kenya, Nigeria, Egypt)',
    'Latin America (Brazil, Mexico, Chile)'
  ];

  private static intents = [
    'Request for Quotation (RFQ)',
    'import procurement requirement',
    'wholesale buyer wanted bulk order',
    'sourcing tender urgent requirement',
    'exclusive distributor agreement wanted',
    'commercial supply contract tender',
    'bulk container order inquiry'
  ];

  private static currentIndex = 0;

  public static getNextQuery(): QueryMatrixItem {
    const familyIndex = this.currentIndex % this.commercialFamilies.length;
    const fam = this.commercialFamilies[familyIndex];
    const subCat = fam.subCategories[Math.floor(this.currentIndex / this.commercialFamilies.length) % fam.subCategories.length];
    const region = this.regions[Math.floor(this.currentIndex / (this.commercialFamilies.length * 2)) % this.regions.length];
    const intent = this.intents[this.currentIndex % this.intents.length];
    
    this.currentIndex++;

    return {
      sector: fam.family,
      commercialFamily: fam.family,
      subCategory: subCat,
      region,
      intent,
      hsPrefix: fam.hsPrefix,
      keyword: `"${subCat}" ${intent} ${region} B2B inquiry specifications`
    };
  }

  public static getBatchQueries(count: number = 4): QueryMatrixItem[] {
    const batch: QueryMatrixItem[] = [];
    for (let i = 0; i < count; i++) {
      batch.push(this.getNextQuery());
    }
    return batch;
  }

  public static getAllFamilies(): string[] {
    return this.commercialFamilies.map(f => f.family);
  }
}
