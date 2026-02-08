import { SNSPlatform } from "../../types/profile";

export const SNS_PLATFORMS: Array<{
    key: SNSPlatform;
    icon?: string;
    label: string;
    isPhone?: boolean;
    isEmail?: boolean;
    isHomepage?: boolean;
  }> = [
    { key: "blog", icon: "/sns/blog.png", label: "블로그" },
    { key: "facebook", icon: "/sns/facebook.png", label: "페이스북" },
    { key: "insta", icon: "/sns/insta.png", label: "인스타그램" },
    { key: "ticktock", icon: "/sns/ticktock.png", label: "틱톡" },
    { key: "x", icon: "/sns/x.png", label: "X (트위터)" },
    { key: "thread", icon: "/sns/thread.png", label: "스레드" },
    { key: "yotube", icon: "/sns/youtube.png", label: "유튜브" },
    { key: "phone", icon: "/sns/call-calling.png", label: "전화번호", isPhone: true },
    { key: "email", icon: "/sns/sms.png", label: "이메일", isEmail: true },
    { key: "homepage", icon: "/sns/global.png", label: "홈페이지", isHomepage: true },
  ];