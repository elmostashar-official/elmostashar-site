/* ============================================================
   المستشار — كتالوج المحتوى
   كل الفيديوهات حقيقية ومرفوعة على قناة المستشار على يوتيوب
   (تم التحقق من كل رابط عبر YouTube oEmbed وقت البناء).
   الأرقام (n) هي أرقام الدروس على القناة نفسها.
   ============================================================ */
window.MST_DATA = {
  brand: {
    name: "المستشار",
    tagline: "منصة تعليمية",
    site: "https://elmostashar.pages.dev",
    youtube: "https://www.youtube.com/@amostashar",
    support: "https://t.me/ElMostasharContact_bot"
  },
  version: "1.0.0",
  courses: [
    {
      id: "math-g3-t1",
      title: "رياضيات — تالتة إعدادي",
      subtitle: "الترم الأول · شرح كامل",
      subject: "رياضيات",
      grade: "تالتة إعدادي",
      free: true,
      price: 0,
      glyph: "∑",
      color: ["#11B295", "#0A6178"],
      teacher: "إعداد: أحمد سامي",
      note: "الدرس الأول والتاني لسه مش مرفوعين على القناة. الباقي كامل.",
      lessons: [
        { n: 3,  title: "الدالة التربيعية", videoId: "NkdEVReF2bs", dur: null },
        { n: 4,  title: "مجموعة الأصفار الحقيقية لدوال كثيرات الحدود", videoId: "g3iislHFXSw", dur: null },
        { n: 5,  title: "دوال الكسور الجبرية النسبية", videoId: "1fDHH8pJTO8", dur: null },
        { n: 6,  title: "المجال المشترك والتساوي بين دالتين", videoId: "Ev4QBkdyVCQ", dur: null },
        { n: 7,  title: "العمليات على الكسور الجبرية", videoId: "vHPBsY0Y_F8", dur: null },
        { n: 8,  title: "تشابه المضلعات", videoId: "1WPKTIDrNZs", dur: null },
        { n: 9,  title: "تشابه المثلثات", videoId: "Op8h23DT1Gc", dur: null },
        { n: 10, title: "التمدد", videoId: "dJsIT2nxaiQ", dur: "12:36" },
        { n: 11, title: "النسب المثلثية للزاوية الحادة", videoId: "nKcbqUFUCao", dur: "13:04" },
        { n: 12, title: "النسب المثلثية للزوايا الخاصة", videoId: "VNMXJ2QLGfc", dur: "16:29" },
        { n: 13, title: "ميل المستقيمين", videoId: "_w-9n29BVwc", dur: "15:24" },
        { n: 14, title: "معادلة الخط المستقيم", videoId: "57nmgtFtfA8", dur: "14:28" },
        { n: 15, title: "مقاييس التشتت", videoId: "yy7734PzbVI", dur: "12:36" },
        { n: 16, title: "مراجعة نهائية — الترم الأول", videoId: "aqRsSu1PmFE", dur: null, review: true }
      ]
    },
    {
      id: "studies-g3-t1",
      title: "دراسات اجتماعية — تالتة إعدادي",
      subtitle: "الترم الأول · تاريخ وجغرافيا",
      subject: "دراسات",
      grade: "تالتة إعدادي",
      free: true,
      price: 0,
      glyph: "🌍",
      color: ["#3B6BFF", "#16297F"],
      teacher: "إعداد: أحمد سامي",
      note: "الدرس الأول لسه مش مرفوع على القناة. الباقي كامل + المراجعة.",
      lessons: [
        { n: 2,  title: "الحضارات القديمة في الأمريكتين", videoId: "L5E4Hh6huX0", dur: null },
        { n: 3,  title: "الكشوف الجغرافية", videoId: "9sj-dU_VXmE", dur: null },
        { n: 4,  title: "حال مصر بعد الحملة الفرنسية", videoId: "SiXwl4NxZtU", dur: null },
        { n: 5,  title: "محمد علي وبناء الدولة الحديثة", videoId: "kwbzuGEUFFA", dur: null },
        { n: 6,  title: "خلفاء محمد علي", videoId: "QLZvK5BbbK8", dur: null },
        { n: 7,  title: "الغابات والحشائش", videoId: "01Z0MegJsyk", dur: null },
        { n: 8,  title: "الصحاري والأنظمة المائية", videoId: "aNjY6_xCuIU", dur: null },
        { n: 9,  title: "التغير المناخي", videoId: "-r6ARPGqKf0", dur: null },
        { n: 10, title: "الثورة العرابية", videoId: "-RmEYrY-UPc", dur: "8:52" },
        { n: 11, title: "كفاح الحركة الوطنية", videoId: "-gvhDVRuzGM", dur: "8:04" },
        { n: 12, title: "مراجعة نهائية — الترم الأول", videoId: "mK13peBA-9s", dur: null, review: true }
      ]
    },
    {
      id: "admin-law",
      title: "قضاء إداري — الفرقة الرابعة",
      subtitle: "محاضرات + ملازم · مدفوع",
      subject: "قانون",
      grade: "كلية الحقوق",
      free: false,
      price: 150,
      glyph: "⚖",
      color: ["#B98A3C", "#5C3A12"],
      teacher: "إعداد: أحمد سامي",
      note: "الكورس مدفوع. المحتوى بيتفتح بكود تفعيل، والمحاضرات نفسها قيد الرفع.",
      lessons: [
        { n: 1, title: "المحاضرة ١ — مقدمة في القضاء الإداري", videoId: null, dur: null, pending: true },
        { n: 2, title: "المحاضرة ٢ — دعوى الإلغاء", videoId: null, dur: null, pending: true },
        { n: 3, title: "المحاضرة ٣ — قضاء التعويض", videoId: null, dur: null, pending: true }
      ]
    }
  ],
  /* إعدادات أول تشغيل (بتتحفظ محليًا وبتتعدل من لوحة الأدمن) */
  seed: {
    settings: {
      ads: {
        enabled: true,
        banner: { title: "منصة المستشار — كورسات وملازم", body: "كل جديد على قناة المستشار: دروس ومراجعات وشورتس.", cta: "افتح القناة", link: "https://www.youtube.com/@amostashar" },
        interstitial: { enabled: false, title: "مساحة إعلانية", body: "مكان مخصص لإعلان بيني بين الدروس.", cta: "", link: "" }
      },
      app: { name: "المستشار", version: "1.0.0" }
    },
    admin: {
      name: "إدارة المستشار",
      email: "admin@elmostashar.app",
      password: "Mostashar@2026"
    },
    /* كود تجريبي جاهز لفتح الكورس المدفوع (يتشال من لوحة الأدمن) */
    codes: [
      { code: "MOSTASHAR-DEMO", courseId: "admin-law", usedBy: null, usedAt: null }
    ]
  }
};
