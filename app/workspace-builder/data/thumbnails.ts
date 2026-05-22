/**
 * Product photo URLs from monis.rent's Strapi CDN.
 *
 * INTEGRATION NOTE: In production these should come from the product API
 * response rather than being hardcoded here. The Product.thumbnail field
 * already accepts any URL string — just point it at the API-returned value.
 */

export const PRODUCT_THUMBNAILS: Record<string, string> = {
  // Chairs
  'chair-ergo':
    'https://strapi.monis.rent/uploads/fantech_oca259s_chair_6_b632a0c529.jpg',
  'chair-furradec':
    'https://strapi.monis.rent/uploads/Furradec_Haru_Plus_1_452a27fb44.jpg',

  // Desks
  'desk-electric':
    'https://strapi.monis.rent/uploads/desk_titel_new_3db151d44c.jpg',
  'desk-mechanical':
    'https://strapi.monis.rent/uploads/Mechanical_Adjustable_Desk_front_new_a83b8077b0.jpg',

  // Monitors
  'monitor-24fhd':
    'https://strapi.monis.rent/uploads/24_full_HD_office_monitor_a24i_2026_be9e6bf958.jpg',
  'monitor-27fhd':
    'https://strapi.monis.rent/uploads/A27i_front_35acc32043.jpg',
  'monitor-27':
    'https://strapi.monis.rent/uploads/27_4_K_A27_U_Multitasking_Monitor_1_ce29d15357.jpg',
  'monitor-32qhd':
    'https://strapi.monis.rent/uploads/32_LG_Fine_Art_addtition_1_1c49831c40.jpg',
  'monitor-34curved':
    'https://strapi.monis.rent/uploads/34_4_K_Gaming_Monitor_7_3f6b2ba627.jpg',
  'monitor-5k':
    'https://strapi.monis.rent/uploads/Apple_Studio_Display_6_94c6329a05.jpg',

  // Lamps
  'lamp-smart':
    'https://strapi.monis.rent/uploads/Xiaomi_Mi_Led_Desk_Lamp_1_S_10_3777ddd163.jpg',
  'lamp-hue':
    'https://strapi.monis.rent/uploads/Philips_Hue_Signe_gradient_table_lamp_new_e4eeba8c56.jpg',

  // Accessories
  'keyboard-mx':
    'https://strapi.monis.rent/uploads/Logitech_MX_keys_1_9977480ae1.jpg',
  'mouse-mx':
    'https://strapi.monis.rent/uploads/Logitech_S3_6_4cf1e523b8.jpg',
  'webcam-brio':
    'https://strapi.monis.rent/uploads/Logitech_Brio_4_K_Webcam_6_d7ea7e69b0.jpg',
  'hub-6in1':
    'https://strapi.monis.rent/uploads/mac_dongle_product_photo_0316bc4b50.jpg',

  // Plant — Unsplash (monis.rent doesn't carry plants yet)
  'plant':
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80',

  // Lifestyle zones — real product photos
  // Coffee machine: monis.rent Strapi CDN (they carry it)
  'coffee-machine':
    'https://strapi.monis.rent/uploads/NESPRESSO_Essenza_Mini_1_b87883f961.jpg',
  // Surfboard, motorcycle, bean bag, tool shelf: Unsplash free stock
  'surfboard':
    'https://images.unsplash.com/photo-1650995696988-c269f4016475?w=400&q=80&auto=format&fit=crop',
  'motorcycle':
    'https://images.unsplash.com/photo-1712213248719-aade0e02a591?w=400&q=80&auto=format&fit=crop',
  'bean-bag':
    'https://images.unsplash.com/photo-1573012678310-a451f9841bb1?w=400&q=80&auto=format&fit=crop',
  'tool-shelf':
    'https://images.unsplash.com/photo-1752051548703-26ced631840e?w=400&q=80&auto=format&fit=crop',
};
