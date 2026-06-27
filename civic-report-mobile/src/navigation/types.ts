export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  MyReports: undefined;
  Notifications: undefined;
  ChatList: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  ReportDetail: { reportId: string };
  ChatRoom: { partnerId: number; partnerName: string };
};
