import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DB_PATH = path.resolve(DATA_DIR, 'unity_db.json');

interface ScryptHashRecord {
  salt: string;
  hash: string;
}

interface DbCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  createdAt: string;
  passwordRecord: ScryptHashRecord;
  savedAddresses: {
    id: string;
    label: string;
    district: string;
    area: string;
    address: string;
    isDefault: boolean;
  }[];
}

interface DbState {
  adminCredential: ScryptHashRecord | null;
  categories: any[];
  homepageSections: any[];
  offers: any[];
  products: any[];
  coupons: any[];
  orders: any[];
  customers: DbCustomer[];
  reviews: any[];
  inquiries: any[];
  newsletter: string[];
  settings: any;
}

const STORE_IMAGES = {
  hero: '/src/assets/images/hero_unity_leather_1795621109984.jpg',
  formalOxford: '/src/assets/images/shoe_formal_oxford_1795621109192.jpg',
  pennyLoafer: '/src/assets/images/shoe_penny_loafer_1795621110908.jpg',
  tasselLoafer: '/src/assets/images/shoe_tassel_loafer_1795621110278.jpg',
  chelseaBoot: '/src/assets/images/shoe_chelsea_boot_1795621111576.jpg',
  casualDerby: '/src/assets/images/shoe_casual_derby_1795621111253.jpg',
  leatherSandal: '/src/assets/images/shoe_leather_sandal_1795621111742.jpg',
  craftsmanship: '/src/assets/images/craftsmanship_atelier_1795621120955.jpg',
};

function createSeedState(): DbState {
  return {
    adminCredential: null,
    categories: [
      { id: 'formal-shoes', name: 'Formal Shoes', subtitle: 'Oxfords & Dress Silhouettes', image: STORE_IMAGES.formalOxford, featured: true, active: true },
      { id: 'loafers', name: 'Loafers', subtitle: 'Classic Penny & Slip-Ons', image: STORE_IMAGES.pennyLoafer, featured: true, active: true },
      { id: 'tassel-loafers', name: 'Tassel Loafers', subtitle: 'Grain & Heritage Detailing', image: STORE_IMAGES.tasselLoafer, featured: true, active: true },
      { id: 'casual-shoes', name: 'Casual Shoes', subtitle: 'Smart-Casual Leather', image: STORE_IMAGES.casualDerby, featured: true, active: true },
      { id: 'chelsea-boots', name: 'Chelsea Boots', subtitle: 'Ankle & Dress Boots', image: STORE_IMAGES.chelseaBoot, featured: true, active: true },
      { id: 'leather-sandals', name: 'Leather Sandals', subtitle: 'Cross-Strap & Buckle', image: STORE_IMAGES.leatherSandal, featured: true, active: true },
      { id: 'leather-slippers', name: 'Leather Slippers', subtitle: 'Everyday Slide Profiles', image: STORE_IMAGES.leatherSandal, featured: true, active: true },
      { id: 'other-footwear', name: 'Other Footwear', subtitle: 'Specialty & Seasonal', image: STORE_IMAGES.hero, featured: true, active: true },
    ],
    homepageSections: [
      { id: 'featured-categories', title: 'Featured Categories', subtitle: 'Explore Unity Leather footwear collections', enabled: true },
      { id: 'latest-collections', title: 'Latest Collections', subtitle: 'Newly added sample styles from Unity Leather', enabled: true },
      { id: 'top-selling', title: 'Top Selling', subtitle: 'Popular men’s formal, loafer, and daily footwear', enabled: true },
      { id: 'sandal', title: 'Sandals', subtitle: 'Genuine leather sandals for warm-weather comfort', enabled: true },
      { id: 'loafer-tassel', title: 'Tassel & Penny Loafers', subtitle: 'Refined slip-on loafers and grain tassel styles', enabled: true },
      { id: 'formal-shoes', title: 'Formal Shoes', subtitle: 'Cap-toe oxfords and dress silhouettes', enabled: true },
      { id: 'casual-shoes', title: 'Casual Shoes', subtitle: 'Everyday smart-casual leather derbies', enabled: true },
      { id: 'boots', title: 'Boots', subtitle: 'Structured leather Chelsea boots', enabled: true },
      { id: 'slippers-other', title: 'Slippers & Other Footwear', subtitle: 'Leather slides and seasonal specialty footwear', enabled: true },
      { id: 'promotional-offers', title: 'Promotional Offers', subtitle: 'Current storewide offers & nationwide Cash on Delivery', enabled: true },
      { id: 'brand-info', title: 'About Unity Leather', subtitle: 'Own-brand & curated partner footwear from Barishal', enabled: true },
      { id: 'outlet-info', title: 'Outlet Location', subtitle: 'Visit our showroom at Nahar Market, Barishal', enabled: true },
      { id: 'contact-payment', title: 'Contact & Secure Payment', subtitle: 'Direct order desk & supported payment methods', enabled: true },
    ],
    offers: [
      {
        id: 'offer-formal',
        kicker: 'Seasonal Offer',
        title: 'Formal & Loafer Value Selection',
        description: 'Sample seasonal pricing on selected Unity Leather dress shoes and loafers. Verify sizing at 01721700847.',
        ctaLabel: 'Shop Formal Shoes',
        targetCategory: 'formal-shoes',
        active: true,
      },
      {
        id: 'offer-cod',
        kicker: 'Bangladesh Dispatch',
        title: 'Cash on Delivery Across 64 Districts',
        description: 'Free showroom pickup at 5th Floor, Nahar Market, Town Hall, Barishal or home courier nationwide.',
        ctaLabel: 'Explore Loafers',
        targetCategory: 'loafers',
        active: true,
      },
    ],
    products: [
      {
        id: 'ul-oxford-01',
        sku: 'UL-FRM-101',
        name: 'Unity Classic Cap-Toe Oxford',
        categoryId: 'formal-shoes',
        categoryLabel: 'Formal Shoes',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 4450,
        originalPriceBdt: 5200,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.formalOxford, STORE_IMAGES.hero, STORE_IMAGES.craftsmanship],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Dark Chocolate', hex: '#382318' },
          { name: 'Charcoal Black', hex: '#252321' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 3, 40: 5, 41: 6, 42: 4, 43: 3, 44: 2 },
        shortDescription: 'Sample catalog listing representing Unity Leather formal oxford styling. Final leather specification and size availability are confirmed by our Nahar Market team prior to dispatch.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Unity Leather Own-Brand' },
          { label: 'Upper & Lining', value: 'Pending store-verified specification' },
          { label: 'Size Range', value: 'EU 39 – 44 (Standard Men’s Fit)' },
        ],
      },
      {
        id: 'ul-oxford-02',
        sku: 'UL-FRM-102',
        name: 'Barishal Executive Plain Dress Shoe',
        categoryId: 'formal-shoes',
        categoryLabel: 'Formal Shoes',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 4200,
        originalPriceBdt: 4800,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.hero, STORE_IMAGES.formalOxford],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Charcoal Black', hex: '#252321' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 2, 40: 4, 41: 5, 42: 4, 43: 3, 44: 2 },
        shortDescription: 'Sample formal dress shoe designed for corporate wear and evening occasions across Bangladesh.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Unity Leather Own-Brand' },
          { label: 'Size Range', value: 'EU 39 – 44' },
        ],
      },
      {
        id: 'ul-oxford-03',
        sku: 'UL-FRM-103',
        name: 'Town Hall Formal Lace-Up Brogue',
        categoryId: 'formal-shoes',
        categoryLabel: 'Formal Shoes',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 3950,
        originalPriceBdt: 4500,
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.formalOxford, STORE_IMAGES.casualDerby],
        colors: [
          { name: 'Dark Chocolate', hex: '#382318' },
          { name: 'Warm Chestnut', hex: '#8A522E' },
        ],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 3, 41: 4, 42: 4, 43: 2, 44: 2 },
        shortDescription: 'Sample formal lace-up silhouette curated from trusted partner suppliers under Unity Leather.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Curated Supplier Line' },
          { label: 'Size Range', value: 'EU 40 – 44' },
        ],
      },
      {
        id: 'ul-oxford-04',
        sku: 'UL-FRM-104',
        name: 'Heritage Wholecut Formal Edition',
        categoryId: 'formal-shoes',
        categoryLabel: 'Formal Shoes',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 4850,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Verify Availability',
        images: [STORE_IMAGES.hero, STORE_IMAGES.formalOxford],
        colors: [{ name: 'Deep Espresso', hex: '#24150F' }],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 2, 41: 3, 42: 3, 43: 2, 44: 1 },
        shortDescription: 'Sample sleek formal dress edition. Confirm current showroom stock via 01721700847.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Unity Leather Own-Brand' },
        ],
      },
      {
        id: 'ul-penny-02',
        sku: 'UL-LOF-204',
        name: 'Unity Burnished Penny Loafer',
        categoryId: 'loafers',
        categoryLabel: 'Loafers',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 3850,
        originalPriceBdt: 4300,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.pennyLoafer, STORE_IMAGES.tasselLoafer, STORE_IMAGES.hero],
        colors: [
          { name: 'Burnished Chestnut', hex: '#5A3522' },
          { name: 'Deep Espresso', hex: '#24150F' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 2, 40: 4, 41: 5, 42: 5, 43: 3, 44: 1 },
        shortDescription: 'Sample catalog listing for classic slip-on penny loafers tailored for office and smart-casual wear across Bangladesh.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Unity Leather Own-Brand' },
        ],
      },
      {
        id: 'ul-tassel-03',
        sku: 'UL-TSL-302',
        name: 'Nahar Signature Grain Tassel Loafer',
        categoryId: 'tassel-loafers',
        categoryLabel: 'Tassel Loafers',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 4150,
        originalPriceBdt: 4650,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.tasselLoafer, STORE_IMAGES.pennyLoafer, STORE_IMAGES.craftsmanship],
        colors: [
          { name: 'Dark Chocolate', hex: '#382318' },
          { name: 'Antique Espresso', hex: '#24150F' },
        ],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 3, 41: 4, 42: 4, 43: 2, 44: 2 },
        shortDescription: 'Sample tassel loafer presentation combining formal poise with effortless slip-on comfort.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Unity Leather Own-Brand' },
        ],
      },
      {
        id: 'ul-loafer-03',
        sku: 'UL-LOF-209',
        name: 'Town Hall Classic Slip-On Loafer',
        categoryId: 'loafers',
        categoryLabel: 'Loafers',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 3450,
        originalPriceBdt: 3900,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.pennyLoafer, STORE_IMAGES.casualDerby],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Dark Chocolate', hex: '#382318' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 3, 40: 5, 41: 5, 42: 4, 43: 3, 44: 2 },
        shortDescription: 'Sample everyday slip-on loafer curated from external footwear suppliers under Unity Leather.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Curated Supplier Line' },
        ],
      },
      {
        id: 'ul-tassel-04',
        sku: 'UL-TSL-308',
        name: 'Barishal Braided Tassel Dress Loafer',
        categoryId: 'tassel-loafers',
        categoryLabel: 'Tassel Loafers',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 4350,
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.tasselLoafer, STORE_IMAGES.hero],
        colors: [{ name: 'Dark Chocolate', hex: '#382318' }],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 2, 40: 3, 41: 4, 42: 3, 43: 2, 44: 1 },
        shortDescription: 'Sample braided tassel loafer for festive gatherings and office formal wear.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-casual-05',
        sku: 'UL-CSL-508',
        name: 'Chestnut Stitched-Welt Casual Derby',
        categoryId: 'casual-shoes',
        categoryLabel: 'Casual Shoes',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 3600,
        originalPriceBdt: 4100,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.casualDerby, STORE_IMAGES.formalOxford],
        colors: [
          { name: 'Warm Chestnut', hex: '#8A522E' },
          { name: 'Dark Chocolate', hex: '#382318' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 4, 40: 5, 41: 5, 42: 4, 43: 3, 44: 2 },
        shortDescription: 'Sample casual leather shoe sourced from our trusted partner footwear suppliers.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
          { label: 'Collection Line', value: 'Curated Supplier Line' },
        ],
      },
      {
        id: 'ul-casual-06',
        sku: 'UL-CSL-512',
        name: 'Unity Everyday Tan Lace-Up Shoe',
        categoryId: 'casual-shoes',
        categoryLabel: 'Casual Shoes',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 3400,
        originalPriceBdt: 3850,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.casualDerby, STORE_IMAGES.pennyLoafer],
        colors: [
          { name: 'Warm Chestnut', hex: '#8A522E' },
          { name: 'Deep Espresso', hex: '#24150F' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 3, 40: 4, 41: 5, 42: 5, 43: 3, 44: 2 },
        shortDescription: 'Sample smart-casual leather pair suitable for daily travel, campus, and weekend attire.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-casual-07',
        sku: 'UL-CSL-519',
        name: 'Nahar Smart-Casual Derby',
        categoryId: 'casual-shoes',
        categoryLabel: 'Casual Shoes',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 3750,
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.casualDerby, STORE_IMAGES.hero],
        colors: [{ name: 'Warm Chestnut', hex: '#8A522E' }],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 3, 41: 4, 42: 4, 43: 2, 44: 1 },
        shortDescription: 'Sample casual derby offering balanced daily comfort.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-sandal-06',
        sku: 'UL-SND-601',
        name: 'Barishal Buckle Cross-Strap Sandal',
        categoryId: 'leather-sandals',
        categoryLabel: 'Leather Sandals',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 2150,
        originalPriceBdt: 2500,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.leatherSandal, STORE_IMAGES.casualDerby],
        colors: [
          { name: 'Dark Chocolate', hex: '#382318' },
          { name: 'Deep Espresso', hex: '#24150F' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 5, 40: 6, 41: 6, 42: 5, 43: 4, 44: 3 },
        shortDescription: 'Sample leather sandal profile designed for warm Bangladesh weather and everyday ease.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-sandal-08',
        sku: 'UL-SND-609',
        name: 'Unity Dual-Strap Comfort Sandal',
        categoryId: 'leather-sandals',
        categoryLabel: 'Leather Sandals',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 2350,
        originalPriceBdt: 2700,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.leatherSandal],
        colors: [{ name: 'Deep Espresso', hex: '#24150F' }],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 4, 40: 5, 41: 6, 42: 5, 43: 3, 44: 2 },
        shortDescription: 'Sample open-toe men’s leather sandal built for Eid and daily summer wear.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-slipper-07',
        sku: 'UL-SLP-703',
        name: 'Classic Banded Leather Slide Slipper',
        categoryId: 'leather-slippers',
        categoryLabel: 'Leather Slippers',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 1950,
        originalPriceBdt: 2250,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.leatherSandal, STORE_IMAGES.pennyLoafer],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Warm Tan', hex: '#9D6B3C' },
        ],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 4, 40: 6, 41: 7, 42: 5, 43: 4, 44: 2 },
        shortDescription: 'Sample leather slipper listing for relaxed daily wear.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-slipper-09',
        sku: 'UL-SLP-710',
        name: 'Town Hall Padded Leather Slipper',
        categoryId: 'leather-slippers',
        categoryLabel: 'Leather Slippers',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 1850,
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.leatherSandal],
        colors: [{ name: 'Dark Chocolate', hex: '#382318' }],
        sizes: [39, 40, 41, 42, 43, 44],
        sizeStock: { 39: 4, 40: 5, 41: 5, 42: 4, 43: 3, 44: 2 },
        shortDescription: 'Sample everyday leather slipper available through our Barishal showroom.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-chelsea-04',
        sku: 'UL-BOT-401',
        name: 'Kirtankhola Structured Chelsea Boot',
        categoryId: 'chelsea-boots',
        categoryLabel: 'Chelsea Boots',
        sourcingModel: 'Unity Leather Own-Brand',
        priceBdt: 5400,
        originalPriceBdt: 6200,
        isNewArrival: true,
        isBestSeller: true,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Limited Sample Sizes',
        images: [STORE_IMAGES.chelseaBoot, STORE_IMAGES.hero, STORE_IMAGES.formalOxford],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Charcoal Black', hex: '#252321' },
        ],
        sizes: [40, 41, 42, 43, 44, 45],
        sizeStock: { 40: 2, 41: 3, 42: 4, 43: 2, 44: 1, 45: 1 },
        shortDescription: 'Sample Chelsea boot entry demonstrating Unity Leather ankle boot styling.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-chelsea-05',
        sku: 'UL-BOT-406',
        name: 'Unity Dress Ankle Chelsea Boot',
        categoryId: 'chelsea-boots',
        categoryLabel: 'Chelsea Boots',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 5150,
        originalPriceBdt: 5800,
        isNewArrival: false,
        isBestSeller: true,
        isFeatured: false,
        isSampleListing: true,
        stockStatus: 'Sample — Confirm at Store',
        images: [STORE_IMAGES.chelseaBoot, STORE_IMAGES.hero],
        colors: [{ name: 'Dark Chocolate', hex: '#382318' }],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 2, 41: 3, 42: 3, 43: 2, 44: 1 },
        shortDescription: 'Sample winter & formal Chelsea boot silhouette curated for Unity Leather customers.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
      {
        id: 'ul-other-08',
        sku: 'UL-OTH-801',
        name: 'Unity Seasonal Specialty Pair',
        categoryId: 'other-footwear',
        categoryLabel: 'Other Footwear',
        sourcingModel: 'Curated Supplier Line',
        priceBdt: 4650,
        originalPriceBdt: 5100,
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: true,
        isSampleListing: true,
        stockStatus: 'Verify Availability',
        images: [STORE_IMAGES.hero, STORE_IMAGES.formalOxford],
        colors: [
          { name: 'Deep Espresso', hex: '#24150F' },
          { name: 'Charcoal Black', hex: '#252321' },
        ],
        sizes: [40, 41, 42, 43, 44],
        sizeStock: { 40: 2, 41: 3, 42: 3, 43: 2, 44: 1 },
        shortDescription: 'Sample specialty footwear listing showcasing curated partner silhouettes available through Unity Leather.',
        specifications: [
          { label: 'Listing Status', value: 'Sample Storefront Catalog Item' },
        ],
      },
    ],
    coupons: [
      { code: 'UNITY10', description: 'Sample 10% introductory storefront discount on orders over ৳ 3,000', discountPercent: 10, minOrderBdt: 3000, active: true },
      { code: 'BARISHAL5', description: 'Sample 5% local showroom appreciation code', discountPercent: 5, minOrderBdt: 1500, active: true },
    ],
    orders: [
      {
        id: 'UL-SAMPLE-1001',
        createdAt: '2026-11-22 14:20',
        customerName: 'Sample Order Reference',
        phone: '01700000000',
        district: 'Barishal',
        area: 'Town Hall',
        address: 'Sample reference order for tracking & admin demonstration',
        deliveryOption: 'Barishal Showroom Pickup (Free)',
        deliveryFeeBdt: 0,
        paymentMethod: 'Cash on Delivery',
        discountBdt: 0,
        subtotalBdt: 4450,
        totalBdt: 4450,
        status: 'Confirmed',
        items: [
          {
            key: 'ul-oxford-01-42-Deep Espresso',
            productId: 'ul-oxford-01',
            name: 'Unity Classic Cap-Toe Oxford',
            categoryLabel: 'Formal Shoes',
            image: STORE_IMAGES.formalOxford,
            priceBdt: 4450,
            originalPriceBdt: 5200,
            size: 42,
            color: { name: 'Deep Espresso', hex: '#24150F' },
            quantity: 1,
          },
        ],
      },
    ],
    customers: [],
    reviews: [],
    inquiries: [],
    newsletter: [],
    settings: {
      announcementText: 'Cash on Delivery across Bangladesh · Visit Barishal Showroom: 5th Floor, Nahar Market, Town Hall · Hotline: 01721700847',
      announcementEnabled: true,
      heroHeadline: 'Crafted for Every Step.',
      heroSubheadline: 'Shop Men’s Formal Shoes, Loafers, Casual Leather Shoes, Chelsea Boots & Sandals — Own-Brand & Curated Footwear from Barishal.',
      storeName: 'UNITY LEATHER',
      storeAddress: '5th Floor, Nahar Market, Town Hall, Barishal, Bangladesh',
      storePhone: '01721700847',
      storeHours: 'Saturday – Thursday, 10:30 AM – 8:30 PM',
      facebookUrl: 'https://www.facebook.com/unityleather3',
      brandStorySummary: 'Unity Leather offers both own-brand footwear manufactured for our house and curated external supplier footwear — delivering dependable men’s leather shoes at fair prices from Barishal.',
      barishalDeliveryFee: 70,
      nationwideDeliveryFee: 130,
      freeDeliveryThreshold: 6000,
      enabledPayments: ['Cash on Delivery', 'bKash', 'Nagad', 'Card / SSLCommerz'],
    },
  };
}

function loadDb(): DbState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedState();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DbState;
    return parsed;
  } catch {
    const seed = createSeedState();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

function saveDb(state: DbState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function hashPassword(password: string): ScryptHashRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, record: ScryptHashRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isSafeImageUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeCustomer(c: DbCustomer) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    district: c.district,
    createdAt: c.createdAt,
    savedAddresses: c.savedAddresses,
  };
}

let db = loadDb();

// In-memory session registries (never persisted to localStorage)
const customerSessions = new Map<string, string>(); // token -> customerId
const adminSessions = new Set<string>(); // token

function getBearerToken(req: express.Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function requireCustomerAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = getBearerToken(req);
  if (!token || !customerSessions.has(token)) {
    res.status(401).json({ error: 'Customer authentication required.' });
    return;
  }
  (req as any).customerId = customerSessions.get(token);
  next();
}

function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = getBearerToken(req);
  if (!token || !adminSessions.has(token)) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Public Storefront Bootstrap
  app.get('/api/storefront', (_req, res) => {
    const mapsApiKey = (
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      ''
    ).trim();

    res.json({
      categories: db.categories,
      homepageSections: db.homepageSections,
      offers: db.offers.filter((o) => o.active),
      products: db.products,
      coupons: db.coupons.filter((c) => c.active),
      reviews: db.reviews.filter((r) => r.published),
      settings: db.settings,
      mapsApiKey,
    });
  });

  // 2. Public Order Placement (Authoritative Server-Side Pricing & Stock Checks)
  app.post('/api/orders', (req, res) => {
    const body = req.body || {};
    const customerName = String(body.customerName || '').trim();
    const phone = String(body.phone || '').replace(/\s+/g, '');
    const email = body.email ? String(body.email).trim() : undefined;
    const district = String(body.district || '').trim();
    const area = String(body.area || '').trim();
    const address = String(body.address || '').trim();
    const notes = body.notes ? String(body.notes).trim() : undefined;
    const deliveryOption = String(body.deliveryOption || '');
    const paymentMethod = String(body.paymentMethod || '');
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : undefined;
    const requestedItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !/^01[3-9]\d{8}$/.test(phone) || !district || !area || !address) {
      res.status(400).json({ error: 'Please provide valid recipient details and Bangladesh mobile number.' });
      return;
    }
    if (requestedItems.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one footwear item.' });
      return;
    }
    if (!db.settings.enabledPayments.includes(paymentMethod)) {
      res.status(400).json({ error: 'Selected payment method is not enabled.' });
      return;
    }

    const verifiedItems: any[] = [];
    let subtotalBdt = 0;

    for (const item of requestedItems) {
      const product = db.products.find((p) => p.id === item.productId);
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      const size = Number(item.size);
      if (!product || !product.sizes.includes(size)) {
        res.status(400).json({ error: 'Invalid product or shoe size in cart.' });
        return;
      }
      const color =
        product.colors.find((c: any) => c.name === item.color?.name) || product.colors[0];
      subtotalBdt += product.priceBdt * qty;
      verifiedItems.push({
        key: `${product.id}-${size}-${color.name}`,
        productId: product.id,
        name: product.name,
        categoryLabel: product.categoryLabel,
        image: product.images[0],
        priceBdt: product.priceBdt,
        originalPriceBdt: product.originalPriceBdt,
        size,
        color,
        quantity: qty,
      });

      if (typeof product.sizeStock?.[size] === 'number') {
        product.sizeStock[size] = Math.max(0, product.sizeStock[size] - qty);
      }
    }

    let discountBdt = 0;
    let appliedCode: string | undefined;
    if (couponCode) {
      const coupon = db.coupons.find((c) => c.code === couponCode && c.active);
      if (coupon && subtotalBdt >= coupon.minOrderBdt) {
        discountBdt = Math.round((subtotalBdt * coupon.discountPercent) / 100);
        appliedCode = coupon.code;
      }
    }

    let deliveryFeeBdt = 0;
    if (deliveryOption === 'Barishal Showroom Pickup (Free)') {
      deliveryFeeBdt = 0;
    } else if (subtotalBdt >= db.settings.freeDeliveryThreshold) {
      deliveryFeeBdt = 0;
    } else if (deliveryOption === 'Barishal City Home Delivery') {
      deliveryFeeBdt = Number(db.settings.barishalDeliveryFee) || 70;
    } else {
      deliveryFeeBdt = Number(db.settings.nationwideDeliveryFee) || 130;
    }

    const totalBdt = Math.max(0, subtotalBdt - discountBdt + deliveryFeeBdt);
    const token = getBearerToken(req);
    const linkedCustomerId = token ? customerSessions.get(token) : undefined;

    const order = {
      id: `UL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString('en-GB', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerId: linkedCustomerId,
      customerName,
      phone,
      email,
      district,
      area,
      address,
      notes,
      deliveryOption,
      deliveryFeeBdt,
      paymentMethod,
      couponCode: appliedCode,
      discountBdt,
      subtotalBdt,
      totalBdt,
      status: 'Pending Verification',
      items: verifiedItems,
    };

    db.orders.unshift(order);
    saveDb(db);
    res.status(201).json({ order });
  });

  // 3. Public Order Tracking (Redacted PII)
  app.get('/api/orders/track/:orderId', (req, res) => {
    const id = String(req.params.orderId || '').trim().toLowerCase();
    const found = db.orders.find((o) => String(o.id).toLowerCase() === id);
    if (!found) {
      res.status(404).json({ error: 'Order ID not found.' });
      return;
    }
    res.json({
      order: {
        id: found.id,
        createdAt: found.createdAt,
        customerName: found.customerName,
        district: found.district,
        deliveryOption: found.deliveryOption,
        totalBdt: found.totalBdt,
        status: found.status,
      },
    });
  });

  // 4. Contact & Newsletter
  app.post('/api/contact', (req, res) => {
    const { name, phone, subject, message } = req.body || {};
    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Name, phone, and message are required.' });
      return;
    }
    db.inquiries.unshift({
      id: `inq-${Date.now()}`,
      name: String(name).trim(),
      phone: String(phone).trim(),
      subject: String(subject || 'Store Inquiry').trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.status(201).json({ ok: true });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (!db.newsletter.includes(email)) {
      db.newsletter.push(email);
      saveDb(db);
    }
    res.status(201).json({ ok: true });
  });

  // 5. Customer Authentication & Account APIs
  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').replace(/\s+/g, '');
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !/^01[3-9]\d{8}$/.test(phone) || password.length < 6) {
      res.status(400).json({ error: 'Valid name, 11-digit BD mobile number, and 6+ char password required.' });
      return;
    }
    if (db.customers.some((c) => c.phone === phone || (email && c.email === email))) {
      res.status(409).json({ error: 'An account with this mobile number or email already exists.' });
      return;
    }

    const customer: DbCustomer = {
      id: `cust-${Date.now()}`,
      name,
      phone,
      email,
      district: 'Barishal',
      createdAt: new Date().toISOString().slice(0, 10),
      passwordRecord: hashPassword(password),
      savedAddresses: [],
    };
    db.customers.push(customer);
    saveDb(db);

    const token = crypto.randomBytes(32).toString('hex');
    customerSessions.set(token, customer.id);

    res.status(201).json({
      token,
      customer: sanitizeCustomer(customer),
      orders: db.orders.filter((o) => o.phone === customer.phone || o.customerId === customer.id),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const identifier = String(req.body?.identifier || '').trim();
    const password = String(req.body?.password || '');
    const customer = db.customers.find(
      (c) => c.phone === identifier.replace(/\s+/g, '') || (c.email && c.email === identifier.toLowerCase())
    );
    if (!customer || !verifyPassword(password, customer.passwordRecord)) {
      res.status(401).json({ error: 'Invalid mobile number/email or password.' });
      return;
    }
    const token = crypto.randomBytes(32).toString('hex');
    customerSessions.set(token, customer.id);
    res.json({
      token,
      customer: sanitizeCustomer(customer),
      orders: db.orders.filter((o) => o.phone === customer.phone || o.customerId === customer.id),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) customerSessions.delete(token);
    res.json({ ok: true });
  });

  app.get('/api/account', requireCustomerAuth, (req, res) => {
    const customer = db.customers.find((c) => c.id === (req as any).customerId);
    if (!customer) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    res.json({
      customer: sanitizeCustomer(customer),
      orders: db.orders.filter((o) => o.phone === customer.phone || o.customerId === customer.id),
    });
  });

  app.put('/api/account/profile', requireCustomerAuth, (req, res) => {
    const customer = db.customers.find((c) => c.id === (req as any).customerId);
    if (!customer) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const { name, email, district, savedAddresses } = req.body || {};
    if (typeof name === 'string' && name.trim()) customer.name = name.trim();
    if (typeof email === 'string') customer.email = email.trim().toLowerCase();
    if (typeof district === 'string' && district.trim()) customer.district = district.trim();
    if (Array.isArray(savedAddresses)) {
      customer.savedAddresses = savedAddresses.slice(0, 10).map((a: any) => ({
        id: String(a.id || `addr-${Date.now()}`),
        label: String(a.label || 'Address').trim(),
        district: String(a.district || 'Barishal').trim(),
        area: String(a.area || '').trim(),
        address: String(a.address || '').trim(),
        isDefault: Boolean(a.isDefault),
      }));
    }
    saveDb(db);
    res.json({ customer: sanitizeCustomer(customer) });
  });

  app.post('/api/account/reviews', requireCustomerAuth, (req, res) => {
    const customer = db.customers.find((c) => c.id === (req as any).customerId);
    if (!customer) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const { orderId, rating, comment } = req.body || {};
    const order = db.orders.find(
      (o) =>
        o.id === orderId &&
        (o.customerId === customer.id || o.phone === customer.phone) &&
        o.status === 'Delivered'
    );
    if (!order) {
      res.status(403).json({ error: 'Only delivered orders belonging to your account can be reviewed.' });
      return;
    }
    const review = {
      id: `rev-${Date.now()}`,
      orderId: order.id,
      customerName: customer.name,
      district: order.district,
      productName: order.items[0]?.name || 'Unity Leather Footwear',
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      comment: String(comment || '').trim(),
      date: new Date().toISOString().slice(0, 10),
      verified: true,
      published: false,
    };
    db.reviews.unshift(review);
    saveDb(db);
    res.status(201).json({ review });
  });

  // 6. Admin Authentication & Bootstrap
  app.get('/api/admin/auth-status', (req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const token = getBearerToken(req);
    res.json({
      configuredByEnv: envPass.length > 0,
      initialized: envPass.length > 0 || db.adminCredential !== null,
      authenticated: Boolean(token && adminSessions.has(token)),
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass.length > 0 || db.adminCredential !== null) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = String(req.body?.password || '');
    if (password.length < 6) {
      res.status(400).json({ error: 'Choose an admin password of at least 6 characters.' });
      return;
    }
    db.adminCredential = hashPassword(password);
    saveDb(db);
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.add(token);
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = String(req.body?.password || '');
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    let valid = false;

    if (envPass.length > 0) {
      valid = safeEqualStrings(password, envPass);
    } else if (db.adminCredential) {
      valid = verifyPassword(password, db.adminCredential);
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator password.' });
      return;
    }
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.add(token);
    res.json({ token });
  });

  // 7. Protected Admin Management Routes
  app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
    res.json({
      categories: db.categories,
      homepageSections: db.homepageSections,
      offers: db.offers,
      products: db.products,
      coupons: db.coupons,
      orders: db.orders,
      customers: db.customers.map(sanitizeCustomer),
      reviews: db.reviews,
      inquiries: db.inquiries,
      settings: db.settings,
    });
  });

  app.put('/api/admin/homepage-sections', requireAdminAuth, (req, res) => {
    const sections = req.body?.sections;
    if (!Array.isArray(sections)) {
      res.status(400).json({ error: 'Invalid sections array.' });
      return;
    }
    db.homepageSections = sections.map((s: any) => ({
      id: String(s.id),
      title: String(s.title || '').trim(),
      subtitle: String(s.subtitle || '').trim(),
      enabled: Boolean(s.enabled),
    }));
    saveDb(db);
    res.json({ homepageSections: db.homepageSections });
  });

  app.put('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
    const cat = db.categories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const { featured, active, subtitle, name, image } = req.body || {};
    if (typeof featured === 'boolean') cat.featured = featured;
    if (typeof active === 'boolean') cat.active = active;
    if (typeof subtitle === 'string') cat.subtitle = subtitle.trim();
    if (typeof name === 'string' && name.trim()) cat.name = name.trim();
    if (typeof image === 'string' && isSafeImageUrl(image)) cat.image = image.trim();
    saveDb(db);
    res.json({ category: cat, categories: db.categories });
  });

  app.post('/api/admin/products', requireAdminAuth, (req, res) => {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const categoryId = String(body.categoryId || 'formal-shoes');
    const cat = db.categories.find((c) => c.id === categoryId) || db.categories[0];
    const priceBdt = Math.max(100, Number(body.priceBdt) || 3500);
    const originalPriceBdt = body.originalPriceBdt ? Math.max(priceBdt, Number(body.originalPriceBdt)) : undefined;
    const rawImages = Array.isArray(body.images) ? body.images.filter(isSafeImageUrl) : [];
    const images = rawImages.length > 0 ? rawImages : [cat.image];

    if (!name) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }

    const sizes = Array.isArray(body.sizes) && body.sizes.length > 0
      ? body.sizes.map(Number)
      : [39, 40, 41, 42, 43, 44];
    const sizeStock: Record<number, number> = {};
    sizes.forEach((s: number) => {
      sizeStock[s] = Number(body.sizeStock?.[s] ?? 4);
    });

    const product = {
      id: `ul-${Date.now()}`,
      sku: String(body.sku || `UL-${Math.floor(1000 + Math.random() * 8999)}`).trim(),
      name,
      categoryId: cat.id,
      categoryLabel: cat.name,
      sourcingModel: body.sourcingModel === 'Curated Supplier Line' ? 'Curated Supplier Line' : 'Unity Leather Own-Brand',
      priceBdt,
      originalPriceBdt,
      isNewArrival: Boolean(body.isNewArrival ?? true),
      isBestSeller: Boolean(body.isBestSeller ?? false),
      isFeatured: Boolean(body.isFeatured ?? true),
      isSampleListing: Boolean(body.isSampleListing ?? true),
      stockStatus: String(body.stockStatus || 'Sample — Confirm at Store'),
      images,
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: 'Deep Espresso', hex: '#24150F' }],
      sizes,
      sizeStock,
      shortDescription: String(
        body.shortDescription || 'Added via Unity Leather Admin Console.'
      ).trim(),
      specifications: Array.isArray(body.specifications)
        ? body.specifications
        : [{ label: 'Listing Status', value: 'Managed via Admin Console' }],
    };

    db.products.unshift(product);
    saveDb(db);
    res.status(201).json({ product, products: db.products });
  });

  app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const curr = db.products[idx];
    const body = req.body || {};
    const nextCat = body.categoryId
      ? db.categories.find((c) => c.id === body.categoryId) || { id: curr.categoryId, name: curr.categoryLabel }
      : { id: curr.categoryId, name: curr.categoryLabel };

    const safeImages = Array.isArray(body.images)
      ? body.images.filter(isSafeImageUrl)
      : curr.images;

    db.products[idx] = {
      ...curr,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : curr.name,
      sku: typeof body.sku === 'string' && body.sku.trim() ? body.sku.trim() : curr.sku,
      categoryId: nextCat.id,
      categoryLabel: nextCat.name,
      sourcingModel:
        body.sourcingModel === 'Curated Supplier Line' || body.sourcingModel === 'Unity Leather Own-Brand'
          ? body.sourcingModel
          : curr.sourcingModel,
      priceBdt: typeof body.priceBdt === 'number' ? Math.max(100, body.priceBdt) : curr.priceBdt,
      originalPriceBdt:
        body.originalPriceBdt === null
          ? undefined
          : typeof body.originalPriceBdt === 'number'
            ? body.originalPriceBdt
            : curr.originalPriceBdt,
      isNewArrival: typeof body.isNewArrival === 'boolean' ? body.isNewArrival : curr.isNewArrival,
      isBestSeller: typeof body.isBestSeller === 'boolean' ? body.isBestSeller : curr.isBestSeller,
      isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : curr.isFeatured,
      stockStatus: typeof body.stockStatus === 'string' ? body.stockStatus : curr.stockStatus,
      images: safeImages.length > 0 ? safeImages : curr.images,
      colors: Array.isArray(body.colors) && body.colors.length > 0 ? body.colors : curr.colors,
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0 ? body.sizes : curr.sizes,
      sizeStock: body.sizeStock && typeof body.sizeStock === 'object' ? body.sizeStock : curr.sizeStock,
      shortDescription:
        typeof body.shortDescription === 'string' ? body.shortDescription.trim() : curr.shortDescription,
    };
    saveDb(db);
    res.json({ product: db.products[idx], products: db.products });
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDb(db);
    res.json({ products: db.products });
  });

  app.put('/api/admin/orders/:id/status', requireAdminAuth, (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const allowed = ['Pending Verification', 'Confirmed', 'Packed', 'In Transit', 'Delivered'];
    const status = String(req.body?.status || '');
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    saveDb(db);
    res.json({ order, orders: db.orders });
  });

  app.post('/api/admin/coupons', requireAdminAuth, (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const discountPercent = Math.min(80, Math.max(1, Number(req.body?.discountPercent) || 10));
    const minOrderBdt = Math.max(0, Number(req.body?.minOrderBdt) || 1500);
    if (!code) {
      res.status(400).json({ error: 'Coupon code is required.' });
      return;
    }
    const coupon = {
      code,
      description: String(req.body?.description || `Promotional ${discountPercent}% offer`).trim(),
      discountPercent,
      minOrderBdt,
      active: true,
    };
    db.coupons = [coupon, ...db.coupons.filter((c) => c.code !== code)];
    saveDb(db);
    res.status(201).json({ coupons: db.coupons });
  });

  app.put('/api/admin/coupons/:code', requireAdminAuth, (req, res) => {
    const coupon = db.coupons.find((c) => c.code === req.params.code);
    if (!coupon) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    coupon.active = Boolean(req.body?.active);
    saveDb(db);
    res.json({ coupons: db.coupons });
  });

  app.post('/api/admin/offers', requireAdminAuth, (req, res) => {
    const { kicker, title, description, ctaLabel, targetCategory } = req.body || {};
    if (!title) {
      res.status(400).json({ error: 'Offer title is required.' });
      return;
    }
    const offer = {
      id: `offer-${Date.now()}`,
      kicker: String(kicker || 'Store Offer').trim(),
      title: String(title).trim(),
      description: String(description || '').trim(),
      ctaLabel: String(ctaLabel || 'Shop Offer').trim(),
      targetCategory: String(targetCategory || 'all'),
      active: true,
    };
    db.offers.unshift(offer);
    saveDb(db);
    res.status(201).json({ offers: db.offers });
  });

  app.put('/api/admin/offers/:id', requireAdminAuth, (req, res) => {
    const offer = db.offers.find((o) => o.id === req.params.id);
    if (!offer) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    const { active, title, description, kicker, ctaLabel } = req.body || {};
    if (typeof active === 'boolean') offer.active = active;
    if (typeof title === 'string' && title.trim()) offer.title = title.trim();
    if (typeof description === 'string') offer.description = description.trim();
    if (typeof kicker === 'string') offer.kicker = kicker.trim();
    if (typeof ctaLabel === 'string') offer.ctaLabel = ctaLabel.trim();
    saveDb(db);
    res.json({ offers: db.offers });
  });

  app.delete('/api/admin/offers/:id', requireAdminAuth, (req, res) => {
    db.offers = db.offers.filter((o) => o.id !== req.params.id);
    saveDb(db);
    res.json({ offers: db.offers });
  });

  app.put('/api/admin/reviews/:id/publish', requireAdminAuth, (req, res) => {
    const rev = db.reviews.find((r) => r.id === req.params.id);
    if (!rev) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    rev.published = !rev.published;
    saveDb(db);
    res.json({ reviews: db.reviews });
  });

  app.put('/api/admin/settings', requireAdminAuth, (req, res) => {
    const body = req.body || {};
    const curr = db.settings;
    db.settings = {
      announcementText:
        typeof body.announcementText === 'string' ? body.announcementText.trim() : curr.announcementText,
      announcementEnabled:
        typeof body.announcementEnabled === 'boolean'
          ? body.announcementEnabled
          : curr.announcementEnabled,
      heroHeadline:
        typeof body.heroHeadline === 'string' && body.heroHeadline.trim()
          ? body.heroHeadline.trim()
          : curr.heroHeadline,
      heroSubheadline:
        typeof body.heroSubheadline === 'string' ? body.heroSubheadline.trim() : curr.heroSubheadline,
      storeName:
        typeof body.storeName === 'string' && body.storeName.trim()
          ? body.storeName.trim()
          : curr.storeName,
      storeAddress:
        typeof body.storeAddress === 'string' && body.storeAddress.trim()
          ? body.storeAddress.trim()
          : curr.storeAddress,
      storePhone:
        typeof body.storePhone === 'string' && body.storePhone.trim()
          ? body.storePhone.trim()
          : curr.storePhone,
      storeHours:
        typeof body.storeHours === 'string' ? body.storeHours.trim() : curr.storeHours,
      facebookUrl:
        typeof body.facebookUrl === 'string' && isSafeImageUrl(body.facebookUrl)
          ? body.facebookUrl.trim()
          : curr.facebookUrl,
      brandStorySummary:
        typeof body.brandStorySummary === 'string'
          ? body.brandStorySummary.trim()
          : curr.brandStorySummary,
      barishalDeliveryFee: Math.max(
        0,
        Number(body.barishalDeliveryFee ?? curr.barishalDeliveryFee)
      ),
      nationwideDeliveryFee: Math.max(
        0,
        Number(body.nationwideDeliveryFee ?? curr.nationwideDeliveryFee)
      ),
      freeDeliveryThreshold: Math.max(
        0,
        Number(body.freeDeliveryThreshold ?? curr.freeDeliveryThreshold)
      ),
      enabledPayments:
        Array.isArray(body.enabledPayments) && body.enabledPayments.length > 0
          ? body.enabledPayments
          : curr.enabledPayments,
    };
    saveDb(db);
    res.json({ settings: db.settings });
  });

  // 8. Vite Dev Middleware vs Static Production Build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Unity Leather server listening at http://${HOST}:${PORT}`);
  });
}

startServer();
