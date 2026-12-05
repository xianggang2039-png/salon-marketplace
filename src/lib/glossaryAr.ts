/**
 * Hand-written Arabic for short UI labels. Single words are ambiguous for machine translation
 * ("Book" → a book, "Home" → a house), so these always win over the automatic translation.
 */
export const AR_GLOSSARY: Record<string, string> = {
  // navigation
  Home: "الرئيسية", Services: "الخدمات", Book: "احجزي", "Book now": "احجزي الآن", Bookings: "الحجوزات", "My bookings": "حجوزاتي",
  Me: "حسابي", "Sign in": "تسجيل الدخول", Register: "إنشاء حساب", "Sign in / Register": "تسجيل الدخول / إنشاء حساب", "Sign out": "تسجيل الخروج",
  "Home Service": "الخدمة المنزلية", "Salons & Artists": "الصالونات والخبيرات", Membership: "العضوية", Offers: "العروض", "Member centre": "مركز العضوية",
  "Cards & coupons": "البطاقات والقسائم", Messages: "الرسائل", Profile: "الملف الشخصي", "Profile & password": "الملف الشخصي وكلمة المرور",
  Language: "اللغة", More: "المزيد", All: "الكل", Website: "الموقع", "View website": "عرض الموقع", Workspace: "مساحة العمل", Admin: "الإدارة",
  "Back office": "لوحة الشريك", "Admin console": "لوحة الإدارة", "Partner back office": "لوحة الشريك", "Staff workspace": "مساحة عمل الموظفة",
  "Super admin": "المديرة العامة", Partner: "شريك", Staff: "الموظفات", Member: "عضوة", Customer: "عميلة", "Become a partner": "انضمي كشريك",
  // home page
  Discover: "اكتشفي", "Menu & prices": "القائمة والأسعار", "Check availability": "عرض المواعيد المتاحة", "In salon": "في الصالون", "At home": "في المنزل",
  Treatment: "الخدمة", "All treatments": "جميع الخدمات", When: "الموعد", Today: "اليوم", Tomorrow: "غداً", "Full menu": "القائمة الكاملة",
  "Up next": "التالي", Trending: "الأكثر طلباً", Hair: "الشعر", Nails: "الأظافر", "On duty": "في الخدمة الآن", Signature: "مميّزة",
  // booking flow
  Next: "التالي", Back: "رجوع", Treatments: "الخدمات", "Salon & artist": "الصالون والخبيرة", "Date & place": "الموعد والمكان", Checkout: "الدفع",
  "Pick a date": "اختاري التاريخ", "Pick a time": "اختاري الوقت", Morning: "الصباح", Afternoon: "بعد الظهر", Evening: "المساء",
  "Any available": "أي خبيرة متاحة", "Your booking": "حجزك", Subtotal: "المجموع الفرعي", "Home visit fee": "رسوم الزيارة المنزلية", Free: "مجاناً",
  Discount: "الخصم", Total: "الإجمالي", Coupon: "القسيمة", "Member card": "بطاقة العضوية", Payment: "طريقة الدفع", Card: "بطاقة بنكية",
  "Cash to artist": "نقداً للخبيرة", "Pay at salon": "الدفع في الصالون", "Confirm booking": "تأكيد الحجز", "Confirm & pay": "تأكيد ودفع",
  "Sign in & continue": "تسجيل الدخول والمتابعة", "Register & continue": "إنشاء حساب والمتابعة", "Booking received": "تم استلام حجزك",
  "Track my booking": "تتبّع حجزي", "Home visit": "زيارة منزلية", Type: "النوع", With: "مع", Where: "المكان", min: "دقيقة", from: "من",
  // statuses
  "Awaiting confirmation": "بانتظار التأكيد", Confirmed: "مؤكَّد", "Stylist assigned": "تم تعيين الخبيرة", "On the way": "في الطريق", Arrived: "وصلت",
  "In service": "قيد الخدمة", Completed: "مكتمل", Cancelled: "ملغى", Awaiting: "بانتظار التأكيد", Upcoming: "قادمة", "To review": "بانتظار التقييم",
  Paid: "مدفوع", "Cash on service": "نقداً عند الخدمة", Cancel: "إلغاء", Rate: "قيّمي", Rebook: "احجزي مجدداً", Save: "حفظ", Salon: "صالون",
  // consoles
  Dashboard: "لوحة التحكم", Orders: "الطلبات", Earnings: "الأرباح", Attendance: "الحضور", Clients: "العميلات", Partners: "الشركاء", Inventory: "المخزون",
  Coupons: "القسائم", Redeem: "استبدال", Overview: "نظرة عامة", "My team": "فريقي", "Accept job": "قبول الطلب", Depart: "انطلاق", "Start work": "بدء العمل",
  Start: "بدء", Done: "تم", "Complete job": "إنهاء الطلب", Points: "النقاط", "Card balance": "رصيد البطاقة",
};
