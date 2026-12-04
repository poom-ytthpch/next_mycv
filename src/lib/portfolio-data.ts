export interface Project {
  name: string;
  nameTh?: string;
  description: string;
  descriptionTh?: string;
  github: string;
  private: boolean;
  employment?: "Contract";
  links?: { label: string; labelTh?: string; href: string }[];
  stacks: string[];
  images: string[];
}

export interface PortfolioData {
  projects: Project[];
  resume: string | null;
}

export const defaultProjects: Project[] = [
  {
    name: "RIS / DaaS — Retail Integration & Data Platform",
    nameTh: "RIS / DaaS — ระบบเชื่อมโยงข้อมูลค้าปลีก",
    descriptionTh: "พัฒนา Microservices ระดับองค์กรสำหรับข้อมูลสินค้าคงคลัง ยอดขาย และโปรโมชันด้วย NestJS และ Python สร้างกระบวนการ ETL และ Batch การซิงก์ข้อมูลแบบเรียลไทม์ การเชื่อมต่อแบบ Event-Driven การตรวจสอบความสอดคล้องของข้อมูล และการประมวลผลข้อความซ้ำ (Message Replay) ดูแลการ Deploy และสนับสนุนระบบ UAT และ Production (PRD) บน Azure Kubernetes Service (AKS) รวมถึงการ Rollout ตรวจสุขภาพ Pod และ CronJob ตรวจสอบ Log และผลการ Release",
    employment: "Contract",
    description: "Enterprise inventory, sales and promotion microservices built with NestJS and Python. Developed ETL and batch workflows, real-time synchronization, event-driven integrations, reconciliation and message replay. Deployed and supported UAT and Production (PRD) on Azure Kubernetes Service (AKS), including Kubernetes rollouts, pod and CronJob health checks, log monitoring and release verification.",
    github: "",
    private: true,
    stacks: ["NestJS", "Python", "Kafka", "RabbitMQ", "Azure Service Bus", "Prefect", "Azure Blob Storage", "AKS", "Kubernetes", "kubectl", "Tencent Cloud"],
    images: [],
  },
  {
    name: "FWD — Insurance Claim Processing",
    nameTh: "FWD — ระบบประมวลผลสินไหมประกันภัย",
    descriptionTh: "พัฒนาระบบประมวลผลสินไหมแบบ Full-Stack และการเชื่อมต่อระบบ รวมถึง ETL การส่งข้อมูลผ่าน Kafka การนำเข้าและส่งออก CSV จำนวนมาก การใช้งาน Oracle Database และ Microsoft SQL Server ตลอดจนการตรวจสอบตัวตนผ่าน DOPA",
    employment: "Contract",
    description: "Full-stack claims processing and system integration, including ETL, Kafka publishing, bulk CSV import/export, Oracle Database and Microsoft SQL Server, and DOPA identity verification.",
    github: "",
    private: true,
    stacks: ["NodeJS", "React", "NextJS", "Oracle Database", "Microsoft SQL Server", "Kafka", "RabbitMQ"],
    images: [],
  },
  {
    name: "CP Match — Import & Export Management",
    nameTh: "CP Match — ระบบจัดการนำเข้าและส่งออก",
    descriptionTh: "พัฒนาระบบ Backend สำหรับจัดการนำเข้าและส่งออกด้วย NestJS, Oracle Database และ TypeORM พร้อม Unit Test และการตรวจสอบคุณภาพโค้ดด้วย SonarQube",
    employment: "Contract",
    description: "Backend import/export management system with NestJS, Oracle Database and TypeORM, supported by unit tests and SonarQube quality checks.",
    github: "",
    private: true,
    stacks: ["NestJS", "NodeJS", "Oracle Database", "TypeORM", "SonarQube"],
    images: [],
  },
  {
    name: "Kubix Digital Asset — Token Platform",
    nameTh: "Kubix Digital Asset — แพลตฟอร์มโทเคนดิจิทัล",
    descriptionTh: "พัฒนาแพลตฟอร์มสินทรัพย์ดิจิทัลสำหรับลูกค้าและเครื่องมือหลังบ้านเพื่อรองรับการซื้อโทเคน รางวัล และรายงาน ออกแบบ GraphQL API และโครงสร้างฐานข้อมูล รวมถึงย้าย Backend จาก Express ไปใช้ Fastify และ TypeGraphQL",
    employment: "Contract",
    description: "Client-facing digital asset platform and back-office tools for token purchases, rewards and reporting. Designed GraphQL APIs and database schemas, and migrated backend services from Express to Fastify and TypeGraphQL.",
    github: "",
    private: true,
    stacks: ["NestJS", "NextJS", "React", "Fastify", "GraphQL", "TypeGraphQL"],
    images: [],
  },
  {
    name: "SWS / Match Chemical — Industrial Water Monitoring & Control",
    nameTh: "SWS / Match Chemical — ระบบตรวจวัดและควบคุมน้ำในอุตสาหกรรม",
    descriptionTh: "พัฒนาแพลตฟอร์ม IoT อุตสาหกรรมครบวงจร รองรับเซนเซอร์สูงสุด 12 ตัวและ 24 ช่องสัญญาณ ข้อมูล Telemetry แบบเรียลไทม์และการควบคุมระยะไกล พัฒนาเฟิร์มแวร์ ESP32-S3 หน้าจอสัมผัส การสื่อสาร Modbus RTU ระบบรีเลย์อัตโนมัติที่ตั้งค่าได้ OTA แบบ Normal/Recovery การพักข้อมูลเมื่อออฟไลน์และวิเคราะห์การ Crash พร้อม NestJS API และ Next.js Dashboard ดูแล Deploy UAT และ Production (PRD) ผ่าน Kubernetes, GitHub Actions และ GitOps รวมถึง Release Frontend ผ่าน Vercel และจัดส่งเฟิร์มแวร์ OTA ผ่าน MinIO",
    description: "End-to-end industrial IoT platform supporting up to 12 sensors and 24 channels, real-time telemetry and remote control. Developed ESP32-S3 touchscreen firmware, Modbus RTU, configurable relay automation, Normal/Recovery OTA, offline telemetry buffering and crash diagnostics, alongside NestJS APIs and a Next.js dashboard. Managed UAT and Production (PRD) deployments through Kubernetes, GitHub Actions and GitOps, with Vercel frontend releases and MinIO-based OTA firmware distribution.",
    github: "",
    private: true,
    links: [
      { label: "Match Chemical Website", labelTh: "เว็บไซต์ Match Chemical", href: "https://matchchemical.co" },
      { label: "SWS Platform", labelTh: "แพลตฟอร์ม SWS", href: "https://sws.matchchemical.co" },
    ],
    stacks: ["NextJS", "NestJS", "NodeJS", "MQTT", "ESP32-S3", "ESP-IDF", "LVGL", "Modbus RTU", "FreeRTOS", "MariaDB", "Docker", "Prisma", "Nginx", "AntD", "Kubernetes", "GitHub Actions", "Argo CD", "Vercel", "MinIO"],
    images: [
      "/images/matchchemical/01.png",
      "/images/matchchemical/02.png",
      "/images/matchchemical/03.png",
      "/images/matchchemical/04.png",
      "/images/matchchemical/05.png",
      "/images/matchchemical/06.png",
      "/images/matchchemical/07.png",
      "/images/matchchemical/08.png",
      "/images/matchchemical/09.png",
    ],
  },
  {
    name: "Daiki AI Pass — AI Chat & Model Access",
    nameTh: "Daiki AI Pass — แพลตฟอร์มแชต AI และการเข้าถึงโมเดล",
    descriptionTh: "แพลตฟอร์มแชต AI และการเข้าถึงโมเดล มีหน้า Guest Chat สำหรับทดลองใช้งานและพื้นที่ทำงานที่ต้องเข้าสู่ระบบ พัฒนา Frontend ด้วย Next.js/React และ Backend ด้วย Go พร้อม Keycloak OIDC/RBAC, LiteLLM Model Gateway การตอบกลับแบบ Streaming และระบบควบคุมการใช้งานและโควตาด้วย PostgreSQL และ Redis",
    description: "AI chat and model-access platform with a public guest chat preview and an authenticated workspace. Developed a Next.js/React frontend and Go backend with Keycloak OIDC/RBAC, LiteLLM model gateway, streamed responses, and usage/quota controls using PostgreSQL and Redis.",
    github: "",
    private: true,
    links: [
      { label: "Try Daiki AI Pass (Guest Chat)", labelTh: "ทดลองใช้ Daiki AI Pass (Guest Chat)", href: "https://daiki-aipass.matchchemical.co/chat" },
    ],
    stacks: ["NextJS", "React", "Go", "Keycloak", "LiteLLM", "PostgreSQL", "Redis", "Docker", "Kubernetes"],
    images: ["/images/daiki-aipass/guest-chat.webp"],
  },
  {
    name: "Fresh Living — Product Management",
    nameTh: "Fresh Living — ระบบจัดการสินค้า",
    descriptionTh: "พัฒนา Dashboard สำหรับผู้ดูแลระบบและฟังก์ชันจัดการสินค้าด้วย Next.js พร้อม API ที่ใช้ Node.js และ MongoDB",
    employment: "Contract",
    description: "Administrative dashboards and product management features using Next.js, with Node.js and MongoDB APIs.",
    github: "",
    private: true,
    stacks: ["NextJS", "NodeJS", "MongoDB"],
    images: [],
  },
  {
    name: "Dog Charge — EV Charging Management (In Progress)",
    nameTh: "Dog Charge — ระบบจัดการสถานีชาร์จรถยนต์ไฟฟ้า (กำลังพัฒนา)",
    descriptionTh: "โปรเจกต์ส่วนตัวสำหรับศึกษาและพัฒนาระบบจัดการสถานีชาร์จรถยนต์ไฟฟ้า การเชื่อมต่ออุปกรณ์ และกระบวนการให้บริการชาร์จ ปัจจุบันอยู่ระหว่างการพัฒนา",
    description:
      "Personal project exploring EV charging station management, device connectivity and charging service workflows. Development is in progress.",
    github: "https://github.com/poom-ytthpch/doc-charge",
    private: false,
    stacks: [
      "NextJS",
      "NestJS",
      "NodeJS",
      "MQTT",
      "Arduino",
      "PlatformIO",
      "MariaDB",
      "Docker",
      "PM2",
      "Prisma",
      "Kafka",
      "Grpc",
      "Redis",
    ],
    images: [
      "/images/doccharge/01.png",
      "/images/doccharge/02.png",
      "/images/doccharge/03.png",
      "/images/doccharge/04.png",
      "/images/doccharge/05.png",
      "/images/doccharge/06.png",
      "/images/doccharge/07.png",
    ],
  },
  {
    name: "Book Library",
    nameTh: "Book Library — ระบบจัดการห้องสมุด",
    descriptionTh: "แอปพลิเคชันจัดการห้องสมุดสำหรับจัดการรายการหนังสือและกระบวนการยืมหนังสือ",
    description:
      "Library management application for book catalog management and borrowing workflows.",
    github: "https://github.com/poom-ytthpch/book-library",
    private: false,
    stacks: ["React", "NestJS", "NodeJS", "MySQL", "AntD", "Redis"],
    images: [
      "/images/booklibrary/01.png",
      "/images/booklibrary/02.png",
      "/images/booklibrary/03.png",
      "/images/booklibrary/04.png",
    ],
  },
];

export const defaultPortfolio: PortfolioData = { projects: defaultProjects, resume: null };
