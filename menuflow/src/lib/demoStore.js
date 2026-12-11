const STORAGE_KEY = 'menuflow_demo_db_v3';

const INITIAL_PLANS = [
  {
    id: 'plan-starter',
    code: 'starter',
    name: 'Starter',
    description: 'Basic digital menu for small cafes and coffee shops.',
    monthly_price: 0,
    max_menu_items: 25,
    max_tables: 5,
    allow_orders: true,
    allow_analytics: false,
    allow_table_qr: false,
    allow_priority_support: false,
    is_active: true,
  },
  {
    id: 'plan-pro',
    code: 'professional',
    name: 'Professional',
    description: 'Unlimited menu items, live table ordering, analytics, and individual table QR codes.',
    monthly_price: 29,
    max_menu_items: null,
    max_tables: null,
    allow_orders: true,
    allow_analytics: true,
    allow_table_qr: true,
    allow_priority_support: false,
    is_active: true,
  },
  {
    id: 'plan-biz',
    code: 'business',
    name: 'Business',
    description: 'All features, advanced analytics, multi-location readiness, and priority support.',
    monthly_price: 79,
    max_menu_items: null,
    max_tables: null,
    allow_orders: true,
    allow_analytics: true,
    allow_table_qr: true,
    allow_priority_support: true,
    is_active: true,
  },
];

function daysAgoIso(days, hour = 13) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 25, 0, 0);
  return d.toISOString();
}

const PHOTOS = {
  beshbarmoq: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700&q=80',
  plov: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&q=80',
  kebab: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=700&q=80',
  soup: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=700&q=80',
  fish: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=700&q=80',
  salad: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=700&q=80',
  greensalad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&q=80',
  tea: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700&q=80',
  drink: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80',
  cake: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700&q=80',
};

const makeItem = (
  id,
  cat,
  name_uz,
  name_ru,
  name_en,
  price,
  image_url,
  stock_quantity,
  desc_uz,
  desc_ru,
  desc_en,
  popular = false
) => ({
  id,
  restaurant_id: 'rest-dodasi',
  category_id: cat,
  name_uz,
  name_ru,
  name_en,
  description_uz: desc_uz,
  description_ru: desc_ru,
  description_en: desc_en,
  price,
  image_url,
  stock_quantity,
  is_available: stock_quantity > 0,
  is_popular: popular,
  prep_time_minutes: 15,
  sort_order: 1,
  menu_item_extras: [],
});

const INITIAL_DB = {
  plans: INITIAL_PLANS,
  platformSettings: {
    id: 1,
    platform_name: 'MenuFlow',
    support_email: 'support@menuflow.uz',
    default_currency: 'UZS',
    maintenance_mode: false,
    allow_public_registration: false,
  },
  restaurants: [
    {
      id: 'rest-dodasi',
      name: 'Dodasi Beshbarmoq',
      slug: 'dodasi-beshbarmoq',
      description:
        "Haqiqiy ta'm avlodlardan • Oilaviy Beshbarmoq Choyxonasi. Olmaliqda beshbarmoq va oshga ixtisoslashgan choyxona (@dodasi_beshbarmoq).",
      logo_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&q=80',
      cover_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1400&q=80',
      address: "5/3-massiv (Oydin dehqon bozori orqasida), Olmaliq",
      phone: '+998 97 672 44 64',
      opening_hours: 'Har kuni 10:00 - 00:00',
      currency: 'UZS',
      languages: ['uz', 'ru', 'en'],
      default_language: 'uz',
      status: 'active',
      plan_id: 'plan-pro',
      created_at: daysAgoIso(30),
    },
  ],
  categories: [
    { id: 'cat-salatlar', restaurant_id: 'rest-dodasi', name_uz: 'Salatlar', name_ru: 'Салаты', name_en: 'Salads', sort_order: 1, is_active: true },
    { id: 'cat-milliy', restaurant_id: 'rest-dodasi', name_uz: 'Milliy taomlar', name_ru: 'Национальные блюда', name_en: 'National Dishes', sort_order: 2, is_active: true },
    { id: 'cat-choylar', restaurant_id: 'rest-dodasi', name_uz: 'Choylar', name_ru: 'Чай', name_en: 'Teas', sort_order: 3, is_active: true },
    { id: 'cat-ichimliklar', restaurant_id: 'rest-dodasi', name_uz: 'Salqin ichimliklar', name_ru: 'Прохладительные напитки', name_en: 'Cold Drinks', sort_order: 4, is_active: true },
    { id: 'cat-shirinliklar', restaurant_id: 'rest-dodasi', name_uz: 'Shirinliklar', name_ru: 'Десерты', name_en: 'Desserts', sort_order: 5, is_active: true },
  ],
  menuItems: [
    // 1. Salatlar
    makeItem('s1', 'cat-salatlar', 'Salat «Dodasi»', 'Салат «Додаси»', 'Dodasi Signature Salad', 55000, PHOTOS.greensalad, 14, "Qaynatilgan mol go'shti, barra bodring, pomidor, rukkola va maxsus firma sousi.", 'Отварная говядина, свежие огурцы, томаты, руккола и фирменный соус.', 'Tender boiled beef, crisp cucumber, tomatoes, arugula, and house dressing.', true),
    makeItem('s2', 'cat-salatlar', 'Salat achichuk', 'Салат ачичук', 'Achichuk Salad', 26000, PHOTOS.salad, 25, "Yupqa to'g'ralgan shirin pomidor, qizil piyoz, achchiq qalampir va rayhon.", 'Спелые томаты, красный лук, острый перец и свежий базилик.', 'Thinly sliced ripe tomatoes, red onion, chili pepper, and fresh basil.'),
    makeItem('s3', 'cat-salatlar', "Salat Go'shtli Miks", 'Салат Мясной Микс', 'Meat Mix Salad', 55000, PHOTOS.greensalad, 10, "Mol tili, dudlangan go'sht, qarsildoq bodring, makkajo'xori va yengil mayonez.", 'Говяжий язык, копчёное мясо, свежие огурцы, кукуруза и лёгкий соус.', 'Beef tongue, smoked beef, cucumber, sweet corn, and light dressing.'),
    makeItem('s4', 'cat-salatlar', 'Salat mujskoy kapriz', 'Салат мужской каприз', 'Mujskoy Kapriz Salad', 58000, PHOTOS.greensalad, 9, "Dudlangan go'sht, qazi, pishloq, qaynatilgan tuxum va mayonezli sous.", 'Копчёная говядина, казы, сыр, перепелиные яйца и пикантная заправка.', 'Smoked beef, qazi sausage, cheese, boiled eggs, and savory dressing.'),
    makeItem('s5', 'cat-salatlar', 'Salat pod vodochku', 'Салат под водочку', 'Pickled & Herb Salad', 55000, PHOTOS.salad, 12, "Tuzlangan bodring, qo'ziqorin, qaynatilgan kartoshka, qizil piyoz va ko'katlar.", 'Маринованные огурцы, грибы, отварной картофель, красный лук и зелень.', 'Pickled cucumbers, marinated mushrooms, baby potatoes, red onion, and herbs.'),
    makeItem('s6', 'cat-salatlar', 'Salat Sezar', 'Салат Цезарь', 'Caesar Salad', 54000, PHOTOS.greensalad, 16, "Grilda pishgan tovuq filesi, aysberg salati, cherri pomidor, suxarik va parmezan.", 'Куриная грудка гриль, салат айсберг, томаты черри, гренки и пармезан.', 'Grilled chicken breast, iceberg lettuce, cherry tomatoes, croutons, and parmesan.'),
    makeItem('s7', 'cat-salatlar', 'Salat Svejiy Assorti', 'Свежее овощное ассорти', 'Fresh Vegetable Assortment', 32000, PHOTOS.salad, 20, "Barra pomidor, bodring, bolgar qalampiri, rediska va yangi ko'katlar to'plami.", 'Ассорти из свежих томатов, огурцов, болгарского перца, редиса и зелени.', 'Fresh seasonal tomatoes, cucumbers, bell peppers, radishes, and garden herbs.'),
    makeItem('s8', 'cat-salatlar', 'Salat Xrustyashiy Baklajan', 'Салат с хрустящими баклажанами', 'Crispy Eggplant Salad', 49500, PHOTOS.greensalad, 11, "Qarsildoq qovurilgan baqlajon, shirin chili sousi, pomidor va kunjut.", 'Хрустящие баклажаны, спелые томаты, кисло-сладкий соус чили и кунжут.', 'Crispy fried eggplant, ripe tomatoes, sweet chili glaze, and sesame seeds.', true),
    makeItem('s9', 'cat-salatlar', 'Salat Yaponcha', 'Японский салат', 'Japanese Style Salad', 59000, PHOTOS.greensalad, 8, "Qovurilgan mol go'shti, bodring, soya sousi, kunjut va maxsus ziravorlar.", 'Обжаренная говядина, свежий огурец, соевый соус и кунжут.', 'Seared beef strips, crisp cucumber, soy-sesame dressing, and herbs.'),
    makeItem('s10', 'cat-salatlar', 'Suzma', 'Сузьма', 'Suzma', 10000, PHOTOS.salad, 30, "An'anaviy quyuq suzma, ko'katlar va rayhon bilan.", 'Традиционная густая сузьма со свежей зеленью.', 'Traditional strained yogurt topped with fresh herbs.'),

    // 2. Milliy taomlar
    makeItem('m1', 'cat-milliy', 'Beshbarmoq Dodasi', 'Бешбармак Додаси', 'Dodasi Beshbarmoq', 110000, PHOTOS.beshbarmoq, 14, "Suyaksiz mol go'shti, qo'lda yoyilgan yupqa xamir, qazi, piyozli qaynatma va sho'rva.", 'Нежная говядина, домашнее тесто, казы, туздук с луком и наваристый бульон.', 'Slow-braised beef, hand-rolled pasta sheets, qazi, onion broth, and herbs.', true),
    makeItem('m2', 'cat-milliy', "Darmon sho'rva", 'Дармон шурпа', 'Darmon Soup', 40000, PHOTOS.soup, 18, "Qo'y go'shti, no'xat, sabzi, kartoshka va shifobaxsh ziravorlardan tayyorlangan sho'rva.", 'Наваристая шурпа из баранины с нутом, морковью, картофелем и специями.', 'Rich lamb broth slow-simmered with chickpeas, carrots, potatoes, and herbs.'),
    makeItem('m3', 'cat-milliy', "To'y oshi (1 kg)", 'Свадебный плов (1 кг)', 'Festive Plov (1 kg)', 60000, PHOTOS.plov, 22, "Lazer guruchi, mol go'shti, sariq sabzi, no'xat, mayiz va zira.", 'Рассыпчатый рис лазер с говядиной, жёлтой морковью, нутом и изюмом.', 'Festive lazer rice with beef, yellow carrots, chickpeas, raisins, and cumin.', true),
    makeItem('m4', 'cat-milliy', "To'y oshi (komplekt)", 'Свадебный плов (комплект)', 'Festive Plov (Set)', 65000, PHOTOS.plov, 15, "To'y oshi, qazi, bedana tuxumi va achichuk salati bilan to'liq porsiya.", 'Плов в комплекте с казы, перепелиным яйцом и салатом ачичук.', 'Complete plov set served with qazi sausage, quail egg, and achichuk salad.'),
    makeItem('m5', 'cat-milliy', "To'y oshi (porsiya)", 'Свадебный плов (порция)', 'Festive Plov (Portion)', 30000, PHOTOS.plov, 28, "1 kishilik issiq to'y oshi porsiyasi.", 'Стандартная горячая порция праздничного плова.', 'Single hot serving of traditional Tashkent festive plov.'),
    makeItem('m6', 'cat-milliy', 'Sazan qovurilgan (1 kg)', 'Жареный сазан (1 кг)', 'Fried Carp (1 kg)', 135000, PHOTOS.fish, 6, "Qarsildoq qilib qovurilgan yangi sazan balig'i, limon va ko'katlar bilan.", 'Хрустящий жареный сазан с лимоном и свежей зеленью.', 'Crispy pan-fried fresh carp served with lemon wedges and herbs.'),
    makeItem('m7', 'cat-milliy', 'Sazan tomatniy (1 kg)', 'Сазан в томатном соусе (1 кг)', 'Carp in Tomato Sauce (1 kg)', 145000, PHOTOS.fish, 5, "Sabzavot va pomidor sousida dimlab pishirilgan sazan balig'i.", 'Нежный сазан, тушённый в ароматном томатно-овощном соусе.', 'Fresh carp braised in rich spiced tomato and vegetable sauce.'),
    makeItem('m8', 'cat-milliy', "Qo'y qovurg'asi", 'Бараньи рёбрышки', 'Lamb Ribs', 65000, PHOTOS.kebab, 11, "Ko'mirda qizartirib pishirilgan sersuv qo'y qovurg'alari.", 'Сочные бараньи рёбрышки, запечённые на древесных углях.', 'Charcoal-grilled succulent lamb ribs seasoned with cumin and sumac.'),
    makeItem('m9', 'cat-milliy', 'Shashlik jigar', 'Шашлык из печени', 'Liver Kebab', 20000, PHOTOS.kebab, 24, "Dumba yog'i bilan o'ralgan yumshoq mol jigari shashligi.", 'Нежная говяжья печень в жировой сетке, приготовленная на мангале.', 'Tender beef liver skewers wrapped in caul fat and grilled over charcoal.'),
    makeItem('m10', 'cat-milliy', "Shashlik mol go'shti", 'Шашлык из говядины', 'Beef Kebab', 27000, PHOTOS.kebab, 30, "Ziravorlarda marinadlangan yumshoq mol go'shti bo'laklari.", 'Сочный шашлык из маринованной вырезки говядины.', 'Charcoal-grilled marinated beef tenderloin skewers.'),
    makeItem('m11', 'cat-milliy', "Shashlik ot go'shti", 'Шашлык из конины', 'Horse Meat Kebab', 25000, PHOTOS.kebab, 14, "An'anaviy usulda marinadlangan mazali ot go'shti shashligi.", 'Традиционный шашлык из маринованной конины на углях.', 'Traditional spiced horse meat skewers grilled over open coals.'),
    makeItem('m12', 'cat-milliy', 'Shashlik qiyma', 'Люля-кебаб', 'Minced Kebab (Qiyma)', 23000, PHOTOS.kebab, 32, "Piyoz va zira bilan tayyorlangan sersuv qiyma shashlik.", 'Ароматный люля-кебаб из рубленого мяса с луком и зирой.', 'Juicy minced beef & lamb kebab seasoned with onion and cumin.'),
    makeItem('m13', 'cat-milliy', "Shashlik qo'y go'shti", 'Шашлык из баранины', 'Lamb Kebab', 29000, PHOTOS.kebab, 22, "Yumshoq qo'y go'shti va dumba yog'i qo'shib pishirilgan shashlik.", 'Классический шашлык из баранины с кусочками курдюка.', 'Classic marinated lamb chunks skewered with tail fat.'),
    makeItem('m14', 'cat-milliy', 'Shashlik sabzavotlar', 'Овощной шашлык', 'Grilled Vegetables', 28000, PHOTOS.kebab, 15, "Pomidor, baqlajon, bolgar qalampiri va piyoz ko'mirda pishirilgan.", 'Запечённые на мангале томаты, баклажаны и болгарский перец.', 'Charcoal-grilled tomatoes, eggplant, bell peppers, and onions.'),
    makeItem('m15', 'cat-milliy', 'Shashlik shampinyon', 'Шашлык из шампиньонов', 'Grilled Mushrooms', 26000, PHOTOS.kebab, 16, "Sarimsoq va sariyog'da marinadlangan shampinyon qo'ziqorinlari.", 'Шампиньоны на мангале в чесночно-сливочном маринаде.', 'Whole button mushrooms marinated in garlic butter and char-grilled.'),
    makeItem('m16', 'cat-milliy', 'Shashlik tovuq qanot', 'Куриные крылышки', 'Chicken Wings Kebab', 19000, PHOTOS.kebab, 26, "Qarsildoq va shirali marinadlangan tovuq qanotchalari.", 'Хрустящие куриные крылышки в пряном маринаде на углях.', 'Crispy spiced chicken wings grilled over fruitwood charcoal.'),
    makeItem('m17', 'cat-milliy', 'Choyxona oshi', 'Чайханский плов', 'Choyxona Plov', 330000, PHOTOS.plov, 4, "Kattagina oilaviy lagan uchun mo'ljallangan qo'y go'shtli choyxona oshi.", 'Большой казан традиционного чайханского плова на компанию.', 'Full family-style platter of traditional choyxona plov cooked in a kazan.', true),
    makeItem('m18', 'cat-milliy', "Choyxona oshi (Bo'ka)", 'Чайханский плов (Бука)', "Choyxona Plov (Bo'ka)", 360000, PHOTOS.plov, 3, "Bo'ka usulida maxsus qozonda tayyorlangan choyxona oshi.", 'Особый букинский чайханский плов с отборным мясом.', 'Special Bo’ka-style choyxona plov prepared to order for groups.'),
    makeItem('m19', 'cat-milliy', "Qozon kabob (mol go'shti)", 'Казан-кабоб (говядина)', 'Kazan Kebab (Beef)', 360000, PHOTOS.kebab, 4, "Qozonda qovurilgan mol go'shti va qizartirilgan kartoshka (kompaniya uchun).", 'Говядина и золотистый картофель, обжаренные в казане (на компанию).', 'Large kazan-roasted beef with golden baby potatoes for sharing.'),
    makeItem('m20', 'cat-milliy', "Qozon kabob (qo'y go'shti)", 'Казан-кабоб (баранина)', 'Kazan Kebab (Lamb)', 340000, PHOTOS.kebab, 5, "Qo'y go'shti qovurg'alari va qizartirilgan kartoshka qozonda pishirilgan.", 'Баранина с золотистым картофелем в казане (на компанию).', 'Kazan-braised lamb ribs and crispy potatoes for the table.'),
    makeItem('m21', 'cat-milliy', "Dimlama (mol go'shti)", 'Дымляма (говядина)', 'Dimlama (Beef)', 360000, PHOTOS.soup, 3, "O'z sharbatida sabzavotlar bilan dimlab pishirilgan mol go'shti.", 'Томлёная в собственном соку говядина с овощами и зеленью.', 'Slow-steamed beef layered with cabbage, carrots, potatoes, and herbs.'),
    makeItem('m22', 'cat-milliy', "Dimlama (qo'y go'shti)", 'Дымляма (баранина)', 'Dimlama (Lamb)', 340000, PHOTOS.soup, 4, "Sabzavotlar va ko'katlar bilan dimlangan yumshoq qo'y go'shti.", 'Баранина, томлённая с сезонными овощами в казане.', 'Slow-steamed lamb with market vegetables in natural juices.'),
    makeItem('m23', 'cat-milliy', 'Sitama', 'Ситама', 'Sitama', 340000, PHOTOS.kebab, 3, "Maxsus retsept bo'yicha qozonda pishirilgan go'shtli firma taomi.", 'Фирменное мясное блюдо на компанию по особому рецепту.', 'House-special slow-cooked meat dish prepared for sharing.'),

    // 3. Choylar
    makeItem('t1', 'cat-choylar', 'Behili choy', 'Чай с айвой', 'Quince Tea', 32000, PHOTOS.tea, 20, "Yangi behi bo'laklari va asal bilan damlangan xushbo'y choynak choy.", 'Ароматный чайник чая со свежей айвой.', 'Porcelain pot of aromatic tea infused with fresh quince slices.'),
    makeItem('t2', 'cat-choylar', 'Imbirli choy', 'Имбирный чай', 'Ginger Tea', 32000, PHOTOS.tea, 20, "Yangi zanjabil, limon va asal qo'shilgan isituvchi choy.", 'Согревающий чай со свежим имбирём, лимоном и мёдом.', 'Warming fresh ginger root tea with lemon and honey.'),
    makeItem('t3', 'cat-choylar', 'Karkadeli choy', 'Чай каркаде', 'Hibiscus Tea', 32000, PHOTOS.tea, 18, "Qizil gibiskus gullari va mevalar bilan damlangan nordon-shirin choy.", 'Насыщенный рубиновый чай каркаде с фруктовыми нотками.', 'Ruby hibiscus flower tea with bright berry notes.'),
    makeItem('t4', 'cat-choylar', "Ko'k choy", 'Зелёный чай', 'Green Tea', 8000, PHOTOS.tea, 50, "An'anaviy 95-nav ko'k choy (choynakda).", 'Традиционный зелёный чай (чайник).', 'Classic loose-leaf green tea brewed in a pot.'),
    makeItem('t5', 'cat-choylar', "Limonli ko'k choy", 'Зелёный чай с лимоном', 'Lemon Green Tea', 12000, PHOTOS.tea, 40, "Yangi limon bo'laklari bilan damlangan ko'k choy.", 'Зелёный чай со свежим лимоном.', 'Freshly brewed green tea with sliced lemon.'),
    makeItem('t6', 'cat-choylar', 'Limonli qora choy', 'Чёрный чай с лимоном', 'Lemon Black Tea', 12000, PHOTOS.tea, 40, "Yangi limon bo'laklari bilan damlangan qora choy.", 'Чёрный чай со свежим лимоном.', 'Rich black tea served with fresh lemon.'),
    makeItem('t7', 'cat-choylar', 'Malinali choy', 'Малиновый чай', 'Raspberry Tea', 32000, PHOTOS.tea, 15, "Yangi malina va yalpiz bilan damlangan shirin choy.", 'Витаминный чай с малиной и мятой.', 'Fragrant raspberry and garden mint tea.'),
    makeItem('t8', 'cat-choylar', 'Olchali choy', 'Вишнёвый чай', 'Cherry Tea', 32000, PHOTOS.tea, 15, "Olcha mevalari va dolchin bilan damlangan xushbo'y choy.", 'Ароматный чай со спелой вишней.', 'Sweet-tart cherry fruit tea.'),
    makeItem('t9', 'cat-choylar', 'Qora choy', 'Чёрный чай', 'Black Tea', 8000, PHOTOS.tea, 50, "An'anaviy qora choy (choynakda).", 'Классический чёрный чай (чайник).', 'Classic loose-leaf black tea.'),
    makeItem('t10', 'cat-choylar', 'Qozoqcha choy', 'Чай по-казахски', 'Kazakh Milk Tea', 32000, PHOTOS.tea, 22, "Sut va qaymoq qo'shib damlangan quyuq qozoqcha choy.", 'Насыщенный казахский чай со сливками и молоком.', 'Traditional rich black tea simmered with milk and cream.', true),

    // 4. Salqin ichimliklar
    makeItem('d1', 'cat-ichimliklar', 'Ayron', 'Айран', 'Ayran (Pitcher)', 20000, PHOTOS.drink, 25, "Muzdek uy ayroni (ko'zada).", 'Домашний охлаждённый айран (графин).', 'Chilled homemade yogurt drink (pitcher).'),
    makeItem('d2', 'cat-ichimliklar', 'Ayron (stakan)', 'Айран (стакан)', 'Ayran (Glass)', 12000, PHOTOS.drink, 30, "Muzdek uy ayroni (1 stakan).", 'Охлаждённый айран (1 стакан).', 'Chilled homemade ayran (single glass).'),
    makeItem('d3', 'cat-ichimliklar', 'Chortoq 0.5', 'Чартак 0.5', 'Chortoq 0.5L', 14000, PHOTOS.drink, 40, "Tabiiy mineral suv Chortoq (0.5 L).", 'Минеральная вода Чартак (0.5 л).', 'Chortoq natural mineral water (0.5L).'),
    makeItem('d4', 'cat-ichimliklar', 'Fanta 1', 'Fanta 1 л', 'Fanta 1L', 14000, PHOTOS.drink, 24, "Muzdek Fanta (1 litr).", 'Охлаждённая Fanta (1 л).', 'Chilled Fanta (1L).'),
    makeItem('d5', 'cat-ichimliklar', 'Fanta 1.5', 'Fanta 1.5 л', 'Fanta 1.5L', 18000, PHOTOS.drink, 20, "Muzdek Fanta (1.5 litr).", 'Охлаждённая Fanta (1.5 л).', 'Chilled Fanta (1.5L).'),
    makeItem('d6', 'cat-ichimliklar', 'Gazli suv', 'Вода с газом', 'Sparkling Water', 5000, PHOTOS.drink, 50, "Gazlangan ichimlik suvi (0.5 L).", 'Газированная вода (0.5 л).', 'Sparkling water (0.5L).'),
    makeItem('d7', 'cat-ichimliklar', 'Gazli suv 1.5 litr', 'Вода с газом 1.5 л', 'Sparkling Water 1.5L', 7000, PHOTOS.drink, 35, "Gazlangan ichimlik suvi (1.5 L).", 'Газированная вода (1.5 л).', 'Sparkling water (1.5L).'),
    makeItem('d8', 'cat-ichimliklar', 'Gazsiz suv', 'Вода без газа', 'Still Water', 5000, PHOTOS.drink, 50, "Gazlanmagan toza suv (0.5 L).", 'Вода без газа (0.5 л).', 'Still mineral water (0.5L).'),
    makeItem('d9', 'cat-ichimliklar', 'Gazsiz suv 1.5 litr', 'Вода без газа 1.5 л', 'Still Water 1.5L', 7000, PHOTOS.drink, 35, "Gazlanmagan toza suv (1.5 L).", 'Вода без газа (1.5 л).', 'Still mineral water (1.5L).'),
    makeItem('d10', 'cat-ichimliklar', 'Kola 0.5', 'Coca-Cola 0.5 л', 'Cola 0.5L', 8000, PHOTOS.drink, 36, "Muzdek Coca-Cola (0.5 L).", 'Охлаждённая Coca-Cola (0.5 л).', 'Chilled Coca-Cola (0.5L).'),
    makeItem('d11', 'cat-ichimliklar', 'Kola 1', 'Coca-Cola 1 л', 'Cola 1L', 14000, PHOTOS.drink, 28, "Muzdek Coca-Cola (1 L).", 'Охлаждённая Coca-Cola (1 л).', 'Chilled Coca-Cola (1L).'),
    makeItem('d12', 'cat-ichimliklar', 'Kola 1.5', 'Coca-Cola 1.5 л', 'Cola 1.5L', 18000, PHOTOS.drink, 24, "Muzdek Coca-Cola (1.5 L).", 'Охлаждённая Coca-Cola (1.5 л).', 'Chilled Coca-Cola (1.5L).'),
    makeItem('d13', 'cat-ichimliklar', 'Qimiz 0.5', 'Кумыс 0.5 л', 'Kumis 0.5L', 48000, PHOTOS.drink, 8, "Tabiiy tog' qimizi (0.5 L).", 'Натуральный горный кумыс (0.5 л).', 'Fresh traditional fermented mare milk (0.5L).', true),
    makeItem('d14', 'cat-ichimliklar', 'Qimiz 1 L', 'Кумыс 1 л', 'Kumis 1L', 60000, PHOTOS.drink, 6, "Tabiiy tog' qimizi (1 L).", 'Натуральный горный кумыс (1 л).', 'Fresh traditional kumis (1L).'),
    makeItem('d15', 'cat-ichimliklar', 'Sok 1 L', 'Сок 1 л', 'Juice 1L', 16000, PHOTOS.drink, 20, "Tabiiy mevali sharbat (1 L).", 'Натуральный фруктовый сок (1 л).', 'Assorted fruit juice (1L).'),

    // 5. Shirinliklar
    makeItem('ds1', 'cat-shirinliklar', 'Chizkeyk «San Sebastyan» vanilniy', 'Чизкейк «Сан-Себастьян» ванильный', 'San Sebastian Cheesecake', 31000, PHOTOS.cake, 7, "Yumshoq krem-pishloqli kuydirilgan San-Sebastyan chizkeyki.", 'Нежный сливочный чизкейк «Сан-Себастьян» с карамельной корочкой.', 'Creamy caramelized Basque burnt vanilla cheesecake.', true),
    makeItem('ds2', 'cat-shirinliklar', 'Medovik', 'Медовик', 'Medovik', 30000, PHOTOS.cake, 10, "Asalli xamir qatlamlari va smetanali kremdan tayyorlangan tort.", 'Классический медовый торт со сметанным кремом.', 'Classic layered honey cake with light sour cream frosting.'),
    makeItem('ds3', 'cat-shirinliklar', 'Napoleon', 'Наполеон', 'Napoleon', 30000, PHOTOS.cake, 9, "Qarsildoq qatlama xamir va vanilli qaymoq kremi.", 'Хрустящие слоёные коржи с нежным заварным кремом.', 'Flaky puff-pastry layers with rich vanilla custard.'),
    makeItem('ds4', 'cat-shirinliklar', 'Napoleon shokoladli', 'Шоколадный Наполеон', 'Chocolate Napoleon', 30000, PHOTOS.cake, 8, "Shokoladli qatlama xamir va belgiya shokoladli kremi.", 'Шоколадные слоёные коржи с бархатным шоколадным кремом.', 'Crispy chocolate pastry layers with velvety cocoa custard.'),
  ],
  tables: [
    { id: 'tbl-1', restaurant_id: 'rest-dodasi', table_number: '1', label: '1-Stol', seats: 4, is_active: true },
    { id: 'tbl-2', restaurant_id: 'rest-dodasi', table_number: '2', label: '2-Stol', seats: 6, is_active: true },
    { id: 'tbl-5', restaurant_id: 'rest-dodasi', table_number: '5', label: '5-Stol (Oilaviy)', seats: 8, is_active: true },
  ],
  orders: [
    {
      id: 'ord-101',
      restaurant_id: 'rest-dodasi',
      order_number: 'MF-8492A1',
      table_number: '5',
      customer_name: 'Azizbek Karimov',
      customer_phone: '+998 90 123 45 67',
      notes: '',
      status: 'preparing',
      total_amount: 252000,
      created_at: daysAgoIso(0, 14),
      updated_at: daysAgoIso(0, 14),
      order_items: [
        { id: 'oi-1', item_name: 'Beshbarmoq Dodasi', quantity: 2, unit_price: 110000, selected_extras: [], subtotal: 220000 },
        { id: 'oi-2', item_name: 'Qozoqcha choy', quantity: 1, unit_price: 32000, selected_extras: [], subtotal: 32000 },
      ],
    },
    {
      id: 'ord-102',
      restaurant_id: 'rest-dodasi',
      order_number: 'MF-7310B4',
      table_number: '2',
      customer_name: 'Madina Aliyeva',
      customer_phone: '+998 93 555 12 34',
      notes: '',
      status: 'pending',
      total_amount: 91000,
      created_at: daysAgoIso(0, 15),
      updated_at: daysAgoIso(0, 15),
      order_items: [
        { id: 'oi-3', item_name: "To'y oshi (komplekt)", quantity: 1, unit_price: 65000, selected_extras: [], subtotal: 65000 },
        { id: 'oi-4', item_name: 'Salat achichuk', quantity: 1, unit_price: 26000, selected_extras: [], subtotal: 26000 },
      ],
    },
  ],
};

export function getDemoDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DB));
  return JSON.parse(JSON.stringify(INITIAL_DB));
}

export function saveDemoDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
  return db;
}

export function enrichRestaurant(rest, db) {
  const plan = db.plans.find((p) => p.id === rest.plan_id) || db.plans[1];
  return {
    ...rest,
    subscriptions: [{ status: 'active', subscription_plans: plan }],
    restaurant_members: [
      {
        id: `mem-${rest.id}`,
        role: 'restaurant_admin',
        profiles: { id: 'demo-user', email: 'admin@menuflow.uz', full_name: 'Dodasi Beshbarmoq Admin' },
      },
    ],
  };
}