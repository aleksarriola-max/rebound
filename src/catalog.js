/* What each brand lists, read on Dec 29, 2026: La Roche-Posay, Vichy and SkinCeuticals from their public US sitemaps and pages, CeraVe from its sitemap.
   Columns: id | line | name | kind | path on the brand's site | barcode when the address shows it | price when the page showed it (US$, that day).
   Left out on purpose: sets, hair, body-only, baby and make-up products, and a few whose active has no kind here (azelaic acid, tranexamic acid...).
   Prices change: they are shown with their date and never used to charge anybody. The first lines of each brand are the ones the bag suggests first. */
const LRP = `
lrp-tol-clean|Toleriane|Toleriane Hydrating Gentle Cleanser|cleanser|our-products/face/face-wash/toleriane-hydrating-gentle-facial-cleanser-tolerianehydratinggentlefacialcleanser.html||19.99
lrp-tol-moist|Toleriane|Toleriane Double Repair Moisturizer|moist|our-products/face/face-moisturizer/toleriane-double-repair-face-moisturizer-tolerianedoublerepair.html||24.99
lrp-hyalu|Hyalu B5|Hyalu B5 Hyaluronic Acid Serum|ha|our-products/face/face-serum/hyalu-b5-pure-hyaluronic-acid-serum-hyaluB5serum.html||53.99
lrp-cica|Cicaplast|Cicaplast Balm B5+|calm|our-products/body/body-lotion/cicaplast-balm-b5-for-dry-skin-irritations-cicaplastbalmb5.html||32.99
lrp-anth|Anthelios|Anthelios UVAir Serum Sunscreen|spf|our-products/sun/face-sunscreen/anthelios-uv-air-spf-50-serum-sunscreen-3606000650114.html|3606000650114|
lrp-mela|Mela B3|Mela B3 Dark Spot Serum|nia|our-products/face/face-serum/mela-b3-dark-spot-serum-with-melasyl-niacinamide-melab3serum.html|3337875890021|60.99
lrp-vc|Vitamin C|Vitamin C12 Serum|vc|our-products/face/face-serum/vitamin-c12-serum-3337875660570.html|3337875660570|
lrp-ret|Retinol B3|Retinol B3 Serum|ret|our-products/face/face-serum/retinol-b3-pure-retinol-serum-3337875694469.html|3337875694469|
lrp-ada|Effaclar|Effaclar Adapalene Gel 0.1%|ret|our-products/face/acne-products/effaclar-adapalene-gel-0.1%25-topical-retinoid-for-acne-3606000527553.html|3606000527553|
lrp-milky|Toleriane|Toleriane Moisturizing Milky Cleanser|cleanser|our-products/face/face-wash/toleriane-moisturizing-milky-facial-cleanser-3337872411830.html|3337872411830|
lrp-mela-gel|Mela B3|Mela B3 Facial Gel Cleanser|nia|our-products/face/face-wash/mela-b3-facial-gel-cleanser-with-melasyl-niacinamide-3337875890069.html|3337875890069|
lrp-vc-gel|Vitamin C|Vitamin C Brightening Facial Cleanser|cleanser|our-products/face/face-wash/vitamin-c-brightening-facial-cleanser-3337875924726.html|3337875924726|
lrp-eff-cream|Effaclar|Effaclar Cream Cleanser for Oily Skin|cleanser|our-products/face/acne-products/effaclar-cream-cleanser-for-oily-skin-3433422404366.html|3433422404366|
lrp-eff-gel|Effaclar|Effaclar Gel Facial Wash for Oily Skin|cleanser|our-products/face/acne-products/effaclar-gel-facial-wash-for-oily-skin-effaclargelcleanser.html||
lrp-eff-med|Effaclar|Effaclar Medicated Acne Face Wash|bha|our-products/face/acne-products/effaclar-medicated-acne-face-wash-effaclaracnewash.html||
lrp-micel|Toleriane|Toleriane Micellar Water|cleanser|our-products/face/face-wash/toleriane-micellar-water-micellarwaterultra.html||
lrp-lip-wash|Lipikar|Lipikar Wash AP+ Body & Face Wash|cleanser|our-products/body/body-wash/lipikar-wash-ap--moisturizing-body-face-wash-lipikarwashap.html||
lrp-lip-ap|Lipikar|Lipikar AP+M Triple Repair Cream|moist|our-products/body/body-lotion/lipikar-ap-m-triple-repair-body-moisturizer-for-dry-skin-lipikarbalmap.html||
lrp-derm|Toleriane|Toleriane Dermallergo Moisturizing Cream|moist|our-products/face/face-moisturizer/toleriane-dermallergo-moisturizing-cream-3337872412486.html|3337872412486|
lrp-derm-n|Toleriane|Toleriane Dermallergo Night Moisturizer|moist|our-products/face/face-moisturizer/toleriane-dermallergo-night-moisturizer-3337875474344.html|3337875474344|
lrp-fluide|Toleriane|Toleriane Fluide Oil-Free Moisturizer|moist|our-products/face/face-moisturizer/toleriane-fluide-oil-free-moisturizer-3337875588676.html|3337875588676|
lrp-matte|Toleriane|Toleriane Double Repair Matte Moisturizer|moist|our-products/face/face-moisturizer/toleriane-double-repair-matte-face-moisturizer-for-oily-skin-3337875782999.html|3337875782999|
lrp-drops|Toleriane|Toleriane Double Repair Moisturizing Drops|moist|our-products/face/face-moisturizer/toleriane-double-repair-moisturizing-drops-3337875950398.html|3337875950398|
lrp-rosal|Toleriane|Toleriane Rosaliac AR Face Cream|calm|our-products/face/face-moisturizer/toleriane-rosaliac-ar-face-cream-for-visible-redness-3337875807043.html|3337875807043|
lrp-hyalu-c|Hyalu B5|Hyalu B5 Suractivated Cream|moist|our-products/face/face-moisturizer/hyalu-b5-suractivated-cream-with-hyaluronic-acid-hyalub5cream.html|3337875920698|
lrp-hyalu-g|Hyalu B5|Hyalu B5 Water Gel Moisturizer|moist|our-products/face/face-moisturizer/hyalu-b5-water-gel-moisturizer-with-hyaluronic-acid-3337875920728.html|3337875920728|
lrp-hydra|Hydraphase|Hydraphase HA Rich Face Cream|moist|our-products/face/face-moisturizer/hydraphase-ha-rich-hyaluronic-acid-face-cream-3337875731409.html|3337875731409|
lrp-eff-mat|Effaclar|Effaclar Mat Mattifying Moisturizer|moist|our-products/face/acne-products/effaclar-mat-mattifying-face-moisturizer-for-oily-skin-3337872413025.html|3337872413025|
lrp-eff-pore|Effaclar|Effaclar Pores Correct Mattifying Moisturizer|moist|our-products/face/face-moisturizer/effaclar-supramolecular-oil-pores-correct-mattifying-moisturizer-3337875950336.html|3337875950336|
lrp-cica-gel|Cicaplast|Cicaplast Gel B5 Skin Protectant|calm|our-products/body/body-lotion/cicaplast-gel-b5-skin-protectant-3337875865302.html|3337875865302|
lrp-cica-spray|Cicaplast|Cicaplast B5 Spray|calm|our-products/body/body-lotion/cicaplast-b5-spray-soothing-repairing-concentrate-3337875909990.html|3337875909990|
lrp-cica-lip|Cicaplast|Cicaplast Lips Restore Lip Balm|lip|our-products/face/lip-balms-and-treatments/cicaplast-lips-hydration-restore-lip-balm-30106659.html||
lrp-nutri|Nutritic|Nutritic Lip Balm|lip|our-products/face/lip-balms-and-treatments/nutritic-lip-balm-30070349.html||
lrp-glyc|Glycolic B5|Glycolic B5 10% Glycolic Acid Serum|aha|our-products/face/face-serum/glycolic-b5-10-pure-glycolic-acid-serum-3337872413162.html|3337872413162|
lrp-vc-cream|Vitamin C|Pure Vitamin C Face Cream|vc|our-products/face/face-serum/pure-vitamin-c-face-cream-3337872413704.html|3337872413704|
lrp-vc-oil|Vitamin C|Vitamin C12 Oil Control Serum|vc|our-products/face/face-serum/vitamin-c12-oil-control-serum-3606000642386.html|3606000642386|
lrp-red-r|Redermic|Redermic R Retinol Cream|ret|our-products/face/face-serum/redermic-r-retinol-cream-3337872413063.html|3337872413063|
lrp-eff-sa|Effaclar|Effaclar Salicylic Acid Acne Serum|bha|our-products/face/acne-products/effaclar-salicylic-acid-acne-treatment-serum-3337875722827.html|3337875722827|
lrp-eff-clar|Effaclar|Effaclar Clarifying Solution Acne Toner|bha|our-products/face/acne-products/effaclar-clarifying-solution-acne-toner-883140040248.html|883140040248|
lrp-eff-ton|Effaclar|Effaclar Astringent Toner for Oily Skin|toner|our-products/face/acne-products/effaclar-astringent-toner-for-oily-skin-3433422408159.html|3433422408159|
lrp-eff-clay|Effaclar|Effaclar Shine Control Clay Mask|mask|our-products/face/acne-products/effaclar-shine-control-clay-mask-3337875533317.html|3337875533317|
lrp-eff-bpo|Effaclar|Effaclar BPO Acne Treatment|bpo|our-products/face/acne-products/effaclar-bpo-multi-target-acne-treatment-with-benzoyl-peroxide-effaclarbpoacnetreatment.html||
lrp-thermal|Thermal Spring Water|Thermal Spring Water Face Mist|toner|our-products/face/face-toner/thermal-spring-water-face-mist-thermalspringwater.html||
lrp-serozinc|Serozinc|Serozinc Face Mist|toner|our-products/face/acne-products/serozinc-face-mist-3433422406728.html|3433422406728|
lrp-hydra-eye|Hydraphase|Hydraphase Intense Eye Cream|eye|our-products/face/eye-cream/hydraphase-intense-hyaluronic-acid-eye-cream-3337872412646.html|3337872412646|
lrp-derm-eye|Toleriane|Toleriane Dermallergo Eye Cream|eye|our-products/face/eye-cream/toleriane-dermallergo-eye-cream-3337872419522.html|3337872419522|
lrp-hyalu-eye|Hyalu B5|Hyalu B5 Eye Serum|eye|our-products/face/eye-cream/hyalu-b5-eye-serum-3337875924719.html|3337875924719|
lrp-vc-eye|Vitamin C|Pure Vitamin C Eye Cream|vc|our-products/face/eye-cream/pure-vitamin-c-eye-cream-3337872413735.html|3337872413735|
lrp-red-eye|Redermic|Redermic R Retinol Eye Cream|ret|our-products/face/eye-cream/redermic-r-retinol-eye-cream-3337872414039.html|3337872414039|
lrp-an-60|Anthelios|Anthelios Ultra Light Fluid SPF 60|spf|our-products/sun/face-sunscreen/anthelios-ultra-light-fluid-facial-sunscreen-spf-60-883140012993.html|883140012993|
lrp-an-min|Anthelios|Anthelios Mineral Zinc Oxide SPF 50|spf|our-products/sun/face-sunscreen/anthelios-mineral-zinc-oxide-sunscreen-spf-50-883140000907.html|883140000907|
lrp-an-tint|Anthelios|Anthelios Mineral Tinted Sunscreen|spf|our-products/sunscreen/tinted-sunscreen/anthelios-mineral-tinted-sunscreen-for-face-with-spf-antheliosmineraltintedsunscreen.html||
lrp-an-def|Anthelios|Anthelios UV Defense SPF 50|spf|our-products/sun/face-sunscreen/anthelios-uv-defense-spf-50-with-bemt-3606000625143.html|3606000625143|
lrp-an-aox|Anthelios|Anthelios AOX Antioxidant Serum SPF 50|spf|our-products/sun/face-sunscreen/anthelios-aox-antioxidant-serum-with-spf-50-sunscreen-3606000403703.html|3606000403703|
lrp-an-cor|Anthelios|Anthelios UV Correct SPF 70|spf|our-products/sun/face-sunscreen/anthelios-uv-correct-face-sunscreen-spf-70-with-niacinamide-3606000591035.html|3606000591035|
lrp-an-hyd|Anthelios|Anthelios UV Hydra SPF 50|spf|our-products/sun/face-sunscreen/anthelios-uv-hydra-hydrating-face-sunscreen-spf-50-with-hyaluronic-acid-3606000613126.html|3606000613126|
lrp-an-tone|Anthelios|Anthelios UV Tone SPF 50|spf|our-products/sun/face-sunscreen/anthelios-uv-tone-sunscreen-spf-50-3606000622050.html|3606000622050|
lrp-an-ctl|Anthelios|Anthelios UV Control SPF 50|spf|our-products/sun/face-sunscreen/anthelios-uv-control-sunscreen-spf-50-3606000622111.html|3606000622111|
lrp-an-airm|Anthelios|Anthelios UV Air Mineral SPF 50|spf|our-products/sun/face-sunscreen/anthelios-uv-air-spf-50-mineral-sunscreen-3606000645721.html|3606000645721|
lrp-an-clear|Anthelios|Anthelios Clear Skin Oil-Free SPF 60|spf|our-products/sun/face-sunscreen/anthelios-clear-skin-oil-free-sunscreen-spf-60-antheliosclearskin.html||
lrp-an-glow|Anthelios|Anthelios Glow SPF 35|spf|our-products/sun/face-sunscreen/anthelios-glow-face-sunscreen-spf-35-antheliosglowspf35.html||
lrp-an-milk|Anthelios|Anthelios Melt-In Milk SPF 60|spf|our-products/sun/body-sunscreen/anthelios-melt-in-milk-sunscreen-spf-60-antheliosmeltinmilk.html||
lrp-an-cool|Anthelios|Anthelios Cooling Water Lotion SPF 60|spf|our-products/sun/body-sunscreen/anthelios-cooling-water-sunscreen-lotion-spf-60-3606000403826.html|3606000403826|
lrp-an-sport|Anthelios|Anthelios UV Pro Sport SPF 50|spf|our-products/sun/body-sunscreen/anthelios-uv-pro-sport-sunscreen-spf-50-3606000643642.html|3606000643642|
lrp-cica-uv|Cicaplast|Cicaplast Balm B5 UV SPF 50|spf|our-products/body/body-lotion/cicaplast-balm-b5-uv-spf-50-3606000621992.html|3606000621992|
lrp-dr-uv|Toleriane|Toleriane Double Repair UV SPF 30|spf|our-products/face/face-moisturizer/toleriane-double-repair-facial-moisturizer-with-spf-tolerianedoublerepairuvspf30.html||
lrp-dr-muv|Toleriane|Toleriane Double Repair Matte SPF 30|spf|our-products/face/face-moisturizer/toleriane-double-repair-matte-face-moisturizer-spf-30-for-oily-skin-3606000638709.html|3606000638709|
lrp-mela-uv|Mela B3|Mela B3 UV Daily Moisturizer SPF 30|spf|our-products/face/face-moisturizer/mela-b3-uv-daily-moisturizer-spf-30-with-melasyl-niacinamide-3337875890113.html|3337875890113|`;
const CER = `
cer-clean|Cleansers|Hydrating Facial Cleanser|cleanser|skincare/cleansers/hydrating-facial-cleanser
cer-daily|Moisturizers|Daily Moisturizing Lotion|moist|skincare/moisturizers/daily-moisturizing-lotion
cer-cream|Moisturizers|Moisturizing Cream|moist|skincare/moisturizers/moisturizing-cream
cer-pm|AM and PM|PM Facial Moisturizing Lotion|moist|skincare/moisturizers/pm-facial-moisturizing-lotion
cer-am|AM and PM|AM Facial Moisturizing Lotion SPF 50|spf|skincare/moisturizers/facial-moisturizers/am-facial-moisturizing-lotion-spf-50
cer-ha|Serums|Hydrating Hyaluronic Acid Serum|ha|skincare/facial-serums/hydrating-hyaluronic-acid-serum
cer-heal|Balms|Healing Ointment|calm|skincare/moisturizers/healing-ointment
cer-foam|Cleansers|Foaming Facial Cleanser|cleanser|skincare/cleansers/foaming-facial-cleanser
cer-c2f|Cleansers|Hydrating Cream-to-Foam Cleanser|cleanser|skincare/cleansers/hydrating-cream-to-foam-cleanser
cer-oil|Cleansers|Hydrating Foaming Oil Cleanser|cleanser|skincare/cleansers/facial-cleansers/hydrating-foaming-oil-cleanser
cer-air|Cleansers|Air Foam Foaming Facial Cleanser|cleanser|skincare/cleansers/air-foam-foaming-facial-cleanser
cer-bar|Cleansers|Hydrating Cleanser Bar|cleanser|skincare/cleansers/hydrating-cleanser-bar
cer-fbar|Cleansers|Foaming Cleanser Bar|cleanser|skincare/cleansers/foaming-cleanser-bar
cer-vcc|Vitamin C|Brightening Vitamin C Cleanser|cleanser|skincare/cleansers/brightening-vitamin-c-cleanser
cer-clay|Cleansers|Clay-to-Foam Cleanser|cleanser|skincare/cleansers/clay-to-foam-cleanser
cer-melt|Make-up removal|Cream to Water Makeup Remover|cleanser|skincare/cleansers/makeup-melter
cer-balm|Make-up removal|Makeup Removing Cleanser Balm|cleanser|skincare/cleansers/makeup-removing-cleanser-balm
cer-wipes|Make-up removal|Hydrating Makeup Removing Wipes|cleanser|skincare/cleansers/hydrating-makeup-removing-plant-based-wipes
cer-eyemk|Make-up removal|Comforting Eye Makeup Remover|cleanser|skincare/cleansers/comforting-eye-makeup-remover
cer-micel|Cleansers|Hydrating Micellar Water|cleanser|skincare/cleansers/micellar-water
cer-sa|SA|Renewing SA Cleanser|bha|skincare/cleansers/renewing-sa-cleanser
cer-acne|Acne|Acne Control Cleanser|bha|skincare/cleansers/acne-salicylic-acid-cleanser
cer-gel|Acne|Acne Control Gel|bha|skincare/acne/acne-control-gel
cer-bpo|Acne|Acne Foaming Cream Cleanser|bpo|skincare/cleansers/acne-benzoyl-peroxide-cleanser
cer-bpw|Acne|Acne Foaming Cream Wash|bpo|skincare/cleansers/facial-cleansers/-acne-foaming-cream-wash-
cer-bha|Toners|BHA Exfoliating Toner|bha|skincare/cleansers/bha-exfoliating-toner
cer-toner|Toners|Hydrating Toner|toner|skincare/cleansers/hydrating-toner
cer-int-c|Moisturizers|Intensive Moisturizing Cream|moist|skincare/moisturizers/intensive-moisturizing-cream
cer-int-l|Moisturizers|Intensive Moisturizing Lotion|moist|skincare/moisturizers/intensive-moisturizing-lotion
cer-oilgel|Moisturizers|Oil Control Moisturizing Gel-Cream|moist|skincare/moisturizers/facial-moisturizers/oil-control-moisturizing-gel-cream
cer-ulgel|Moisturizers|Ultra-Light Moisturizing Gel|moist|skincare/moisturizers/facial-moisturizers/ultra-light-moisturizing-gel
cer-hagel|Moisturizers|Hydrating Hyaluronic Acid Water Gel|moist|skincare/moisturizers/facial-moisturizers/hydrating-hyaluronic-acid-water-gel
cer-night|Skin Renewing|Skin Renewing Night Cream|moist|skincare/moisturizers/skin-renewing-night-cream
cer-day|Skin Renewing|Skin Renewing Day Cream|spf|skincare/moisturizers/skin-renewing-day-cream
cer-goil|Skin Renewing|Skin Renewing Gel Oil|moist|skincare/moisturizers/skin-renewing-gel-oil
cer-vcl|Vitamin C|Brightening Vitamin C Lotion|vc|skincare/moisturizers/brightening-vitamin-c-lotion
cer-vc|Skin Renewing|Skin Renewing Vitamin C Serum|vc|skincare/facial-serums/skin-renewing-vitamin-c-serum
cer-rr|Serums|Resurfacing Retinol Serum|ret|skincare/facial-serums/resurfacing-retinol-serum
cer-sr|Skin Renewing|Skin Renewing Retinol Serum|ret|skincare/facial-serums/skin-renewing-retinol-serum
cer-aha|Skin Renewing|Skin Renewing Nightly Exfoliating Treatment|aha|skincare/facial-serums/skin-renewing-nightly-exfoliating-treatment
cer-eye|Eyes|Eye Repair Cream|eye|skincare/moisturizers/eye-repair-cream
cer-sreye|Skin Renewing|Skin Renewing Eye Cream|eye|skincare/moisturizers/facial-moisturizers/skin-renewing-eye-cream
cer-vceye|Vitamin C|Skin Renewing Vitamin C Eye Cream|vc|skincare/moisturizers/facial-moisturizers/skin-renewing-vitamin-c-eye-cream
cer-lip|Balms|Healing Lip Balm|lip|skincare/ointment/healing-ointment-lip-balm
cer-ecz|Moisturizers|Eczema Relief Moisturizing Cream|moist|skincare/moisturizers/eczema-relief-moisturizing-cream
cer-itch|Moisturizers|Itch Relief Moisturizing Cream|moist|skincare/moisturizers/itch-relief-moisturizing-cream
cer-sac|SA|SA Cream for Rough & Bumpy Skin|bha|skincare/moisturizers/sa-cream-for-rough-and-bumpy-skin
cer-sal|SA|SA Lotion for Rough & Bumpy Skin|bha|skincare/moisturizers/sa-lotion-for-rough-and-bumpy-skin
cer-sbri|Skin Renewing|Skin Renewing Brightening Lotion SPF 30|spf|skincare/moisturizers/facial-moisturizers/skin-renewing-brightening-lotion-spf-30
cer-ul30|Moisturizers|Ultra-Light Moisturizing Lotion SPF 30|spf|skincare/moisturizers/ultra-light-moisturizing-lotion-spf-30
cer-inv|Sunscreen|Invisible Mineral Sunscreen SPF 50|spf|sunscreen/invisible-mineral-sunscreen
cer-m30|Sunscreen|Hydrating Mineral Sunscreen Face SPF 30|spf|sunscreen/face/hydrating-mineral-sunscreen-face-lotion-spf-30
cer-m50|Sunscreen|Hydrating Mineral Sunscreen Face SPF 50|spf|sunscreen/face/hydrating-mineral-sunscreen-face-lotion-spf-50
cer-tl|Sunscreen|Mineral Sunscreen Sheer Tint Light SPF 30|spf|sunscreen/face/hydrating-mineral-sunscreen-spf-30-face-sheer-tint-light
cer-tm|Sunscreen|Mineral Sunscreen Sheer Tint Medium SPF 30|spf|sunscreen/face/hydrating-mineral-sunscreen-spf-30-face-sheer-tint-medium
cer-td|Sunscreen|Mineral Sunscreen Sheer Tint Deep SPF 30|spf|sunscreen/face/hydrating-mineral-sunscreen-spf-30-face-sheer-tint-deep
cer-uh30|Sunscreen|Ultra-Light Hydrating Sunscreen SPF 30|spf|sunscreen/face/ultra-light-hydrating-sunscreen-spf-30
cer-uh50|Sunscreen|Ultra-Light Hydrating Sunscreen SPF 50|spf|sunscreen/face/ultra-light-hydrating-sunscreen-spf-50
cer-sheer|Sunscreen|Hydrating Sheer Sunscreen SPF 30|spf|sunscreen/hydrating-sheer-sunscreen-broad-spectrum-spf-30-for-face-and-body
cer-stick|Sunscreen|Mineral Sunscreen Stick|spf|sunscreen/mineral-sunscreen/mineral-sunscreen-stick`;
const VIC = `
vic-clean|Pureté Thermale|Pureté Thermale Gel Cleanser|cleanser|skin-care/purete-thermale-fresh-cleansing-gel-puretethermalegelcleanser.html
vic-89|Minéral 89|Minéral 89 Daily Booster|ha|mineral-89-hydrating-and-plumping-serum-mineral89.html|3337875594516
vic-89c|Minéral 89|Minéral 89 Fragrance-Free Cream|moist|skin-care/mineral-89-fragrance-free-cream-3337875839624.html|3337875839624
vic-spf|Capital Soleil|Capital Soleil UV-Age Daily SPF 60|spf|skin-care/capital-soleil-uv-age-daily-spf-60-3337875906142.html|3337875906142
vic-vc|LiftActiv|LiftActiv 16% Vitamin C Serum|vc|skin-care/skin-care-product-type/face-serum/liftactiv-vitamin-c-serum-vitamincserum.html
vic-jelly|Minéral 89|Minéral 89 Hydrating Jelly Cleanser|cleanser|skin-care/mineral-89-hydrating-jelly-cleanser-3337875966405.html|3337875966405
vic-micel|Pureté Thermale|Pureté Thermale Mineral Micellar Water|cleanser|skin-care/skin-care-product-type/facial-cleanser-toner/purete-thermale-mineral-micellar-water-for-sensitive-skin-puretethermale3in1micellarwater.html
vic-3in1|Pureté Thermale|Pureté Thermale 3-in-1 One Step Cleanser|cleanser|skin-care/skin-care-product-type/facial-cleanser-toner/purete-thermale-3-in-1-face-cleanser-puretethermale3in1onestepcleanser.html
vic-norm-gel|Normaderm|Normaderm PhytoAction Gel Cleanser|bha|skin-care/normaderm-phytoaction-salicylic-acid-gel-cleanser-normadermphytoactiongel.html
vic-norm-m|Normaderm|Normaderm PhytoAction Acne Moisturizer|bha|skin-care/normaderm-phytoaction-acne-control-moisturizer-with-salicylic-acid-3337875660617.html|3337875660617
vic-norm-s|Normaderm|Normaderm BHA Exfoliating Serum|bha|skin-care/normaderm-bha-exfoliating-serum-3337875792301.html|3337875792301
vic-mist|Volcanic Water|Vichy Volcanic Water Face Mist|toner|skin-care/skin-care-product-type/facial-cleanser-toner/vichy-volcanic-water-face-mist-mineralizingthermalwater.html
vic-89r|Minéral 89|Minéral 89 100H Rich Cream|moist|skin-care/ingredient/niacinamide/mineral-89-100h-rich-cream-3337875895637.html|3337875895637
vic-89s|Minéral 89|Minéral 89 Moisture Matte Sorbet|moist|mineral-89-moisture-matte-sorbet-3337875894104.html|3337875894104
vic-89n|Minéral 89|Minéral 89 Moisture Recovery Night Cream|moist|skin-care/mineral-89-moisture-recovery-night-cream-3337875916998.html|3337875916998
vic-89e|Minéral 89|Minéral 89 Hyaluronic Acid Eye Gel|eye|skin-care/skin-care-product-type/eye-care/mineral-89-hyaluronic-acid-eye-gel-3337875596763.html|3337875596763
vic-la-d|LiftActiv|LiftActiv Anti-Wrinkle Day Cream|moist|skin-care/skin-care-product-type/face-moisturizer/liftactiv-anti-wrinkle-day-cream%C2%A0-3337871328795.html|3337871328795
vic-la-n|LiftActiv|LiftActiv Anti-Wrinkle Night Cream|moist|skin-care/skin-care-product-type/night-cream/liftactiv-anti-wrinkle-night-cream-3337871322502.html|3337871322502
vic-la-f|LiftActiv|LiftActiv H.A. Firming Day Cream|moist|skin-care/liftactiv-h.a.-anti-wrinkle-firming-day-cream-3337875849999.html|3337875849999
vic-la-ha|LiftActiv|LiftActiv Supreme H.A. Wrinkle Corrector|ha|skin-care/liftactiv-supreme-hyaluronic-acid-wrinkle-corrector-serum-3337875719209.html|3337875719209
vic-la-eye|LiftActiv|LiftActiv Hyaluronic Acid Eye Cream|eye|skin-care/skin-care-product-type/eye-care/liftactiv-hyaluronic-acid-eye-cream-3337871323332.html|3337871323332
vic-co-d|LiftActiv|LiftActiv Collagen Specialist 16 Day Cream|moist|skin-care/liftactiv-collagen-specialist-16-day-cream-3606000673786.html|3606000673786
vic-co-n|LiftActiv|LiftActiv Collagen Specialist 16 Night Cream|moist|skin-care/liftactiv-collagen-specialist-16-night-cream-3337875722520.html|3337875722520
vic-co-e|LiftActiv|LiftActiv Collagen Specialist 16 Eye Cream|eye|skin-care/liftactiv-collagen-specialist-16-eye-cream-3337875873048.html|3337875873048
vic-b3|LiftActiv|LiftActiv B3 Serum for Dark Spots|nia|anti-aging-serum/liftactiv-b3-serum-for-dark-spots-3337875734905.html|3337875734905
vic-b3n|LiftActiv|LiftActiv B3 Night Cream|nia|skin-care/liftactiv-b3-night-cream-3337875873086.html|3337875873086
vic-ret|LiftActiv|LiftActiv Pure Retinol Serum|ret|skin-care/liftactiv-pure-retinol-serum-3337875821636.html|3337875821636
vic-tint|Capital Soleil|Capital Soleil Tinted Mineral SPF 60|spf|capital-soleil-tinted-100-mineral-sunscreen-spf-60-3337875650403.html|3337875650403`;
const SKC = `
skc-clean|Cleanse|Gentle Cleanser|cleanser|facial-cleansers/gentle-cleanser/S33.html||
skc-vc|Prevent|C E Ferulic|vc|vitamin-c-serums/c-e-ferulic-with-15-l-ascorbic-acid/S17.html||185
skc-ha|Correct|H.A. Intensifier Multi-Glycan|ha|hyaluronic-acid-serums/hyaluronic-acid-intensifier-multi-glycan/S122.html||120
skc-tlr|Correct|Triple Lipid Restore 2:4:2|moist|anti-aging-creams/triple-lipid-restore-2-4-2/S09.html||155
skc-spf|Protect|Physical Fusion UV Defense SPF 50|spf|sunscreens/physical-fusion-uv-defense-sunscreen-spf-50/S54.html||
skc-ret|Correct|Retinol 0.3|ret|retinol-creams/retinol-0.3/S68.html|3606000507142|
skc-r5|Correct|Retinol 0.5|ret|retinol-creams/retinol-0.5/S69.html|883140024705|
skc-simply|Cleanse|Simply Clean|cleanser|facial-cleansers/simply-clean--our-best-cleanser-for-oily-skin/S78.html||
skc-purif|Cleanse|Purifying Cleanser with Glycolic Acid|aha|facial-cleansers/purifying-cleanser-with-glycolic-acid/S62.html|3606000472068|
skc-glyren|Cleanse|Glycolic Renewal Cleanser|aha|facial-cleansers/glycolic-renewal-cleanser/S35.html||
skc-lha|Cleanse|LHA Cleansing Gel|bha|facial-exfoliators/lha-cleansing-gel/S41.html||
skc-lhat|Tone|LHA Toner|bha|facial-toners-and-mists/lha-toner/S43.html||
skc-eqt|Tone|Equalizing Toner|toner|facial-toners-and-mists/equalizing-toner/S28.html||
skc-mist|Tone|Phyto Corrective Essence Mist|toner|facial-toners-and-mists/phyto-corrective-essence-mist/S59.html||
skc-g10|Correct|Glycolic 10 Renew Overnight|aha|facial-exfoliators/glycolic-10-renew-overnight/S34.html|3606000480926|
skc-scrub|Exfoliate|Micro-Exfoliating Scrub|mask|facial-exfoliators/micro-exfoliating-scrub/S46.html|3606000468665|
skc-clay|Masks|Clarifying Clay Mask|mask|facial-masks/clarifying-clay-mask-for-acne-prone-skin/S18.html|635494130003|
skc-pcm|Masks|Phyto Corrective Mask|calm|facial-masks/phyto-corrective-mask/S61.html|3606000436640|
skc-bio|Masks|Biocellulose Restorative Mask|calm|facial-masks/biocellulose-restorative-mask/S101.html|3606000497573|
skc-phl|Prevent|Phloretin CF with Ferulic Acid|vc|vitamin-c-serums/phloretin-cf-with-ferulic-acid/S52.html||
skc-phg|Prevent|Phloretin CF Gel|vc|vitamin-c-serums/phloretin-cf-gel-antioxidant-treatment/S51.html|883140003953|
skc-sil|Prevent|Silymarin CF|vc|vitamin-c-serums/silymarin-cf/S77.html||
skc-s10|Prevent|Serum 10 Vitamin C|vc|vitamin-c-serums/serum-10-vitamin-c-antioxidant-serum/S72.html||
skc-b5|Correct|Hydrating B5 Gel|ha|hydrating-serums/hydrating-b5-gel/S39.html|635494117004|
skc-blem|Correct|Blemish + Age Defense|bha|oil-free-serums/blemish-plus-age-defense/S11.html|883140500971|
skc-b3|Moisturize|Metacell Renewal B3|nia|moisturizers/metacell-renewal-b3/S45.html|3606000400429|
skc-daily|Moisturize|Daily Moisture|moist|moisturizers/daily-moisture/S23.html|635494134001|
skc-emo|Moisturize|Emollience|moist|moisturizers/emollience/S26.html|635494133004|
skc-epi|Moisturize|Epidermal Repair|calm|moisturizers/epidermal-repair/S27.html|883140021674|
skc-hyb|Moisturize|Hydra Balm|calm|moisturizers/hydra-balm/S38.html|883140501015|
skc-red|Correct|Redness Neutralizer|calm|travel-size-products/redness-neutralize/S63.html|883140020493|
skc-age|Correct|A.G.E. Interrupter Advanced|moist|anti-aging-creams/a.g.e.-interrupter-advanced/S117.html||
skc-ptc|Correct|P-TIOX Anti-Wrinkle Peptide Cream|moist|anti-aging-creams/p-tiox-anti-wrinkle-cream/S134.html||150
skc-ageeye|Eyes|A.G.E. Advanced Eye|eye|anti-aging-creams/a.g.e.-advanced-eye-for-dark-circles/S119.html||125
skc-aoxeye|Eyes|AOX+ Eye Gel|vc|eye-care/aoxplus-eye-gel/S08.html|883140004356|
skc-eyeb|Eyes|Eye Balm|eye|eye-care/eye-balm/S29.html|635494169003|
skc-lip|Lips|Antioxidant Lip Repair|lip|lip-care/antioxidant-lip-repair/S07.html|883140025610|
skc-dbuv|Protect|Daily Brightening UV Defense SPF 30|spf|sunscreens/daily-brightening-uv-defense-sunscreen-spf-30/S22.html|3606000578579|
skc-fmuv|Protect|Future Mineral UV Defense SPF 50|spf|sunscreens/future-mineral-uv-defense-sunscreen-spf-50/S135.html||`;
export const SEEN = '2026-12-29';
export const CATALOG_LDB = [['La Roche-Posay', 'https://www.laroche-posay.us/', LRP], ['CeraVe', 'https://www.cerave.com/', CER], ['Vichy', 'https://www.vichyusa.com/', VIC], ['SkinCeuticals', 'https://www.skinceuticals.com/skincare/', SKC]]
  .flatMap(([brand, base, t]) => t.trim().split('\n').map(l => { const [id, line, name, kind, path, ean, price] = l.split('|'); return { id, brand, line, name, kind, url: base + path, ...(ean ? { ean: ean.padStart(13, '0') } : {}), ...(price ? { price: +price } : {}) }; }));
