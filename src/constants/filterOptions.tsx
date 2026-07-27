import {
  EmailIcon,
  File,
  ImageIcon,
  InstaDirIcon,
  Location,
  MailIcon,
  MessangerIcon,
  Snap,
  Template,
  WhatsAppIcon,
  loactionIcon,
  Address,
} from '../assets/images';

export const buttons = [
  {
    id: 1,
    label: 'Templates',
    svg: Template,
    color: '#F9EDFF',
  },
  {
    id: 2,
    label: 'Image/Video',
    svg: ImageIcon,
    color: '#FFF1EB',
  },
  // {
  //   id: 3,
  //   label: 'Audio',
  //   svg: Location,
  //   color: '#FFEBF8',
  // },
  {
    id: 3,
    label: 'File',
    svg: File,
    color: '#EBF4FF',
  },
  {
    id: 4,
    label: 'Request Location',
    svg: loactionIcon,
    color: '#FFEBF8',
  },
  {
    id: 4,
    label: 'Request Address',
    svg: Address,
    color: '#FFEBF8',
  },
];
export const menuOptions = [
  {
    item: 'User Assign',
  },
  {
    item: 'Reminder',
  },
  {
    item: 'Search',
  },
  {
    item: 'Block',
  },
  // {
  //   item: 'Tags',
  // },
  // {
  //   item: 'Read/Unread',
  // },
];

export const dashBoardItems = [
  {
    label: 'WhatsApp',
    svg: WhatsAppIcon,
    title: 'Send and Receive WhatsApp message within your Inbox',
  },
  // {
  //   label: 'Messenger',
  //   svg: MessangerIcon,
  //   title: 'Messenger chats connection',
  // },
  // {
  //   label: 'Insta Direct Message',
  //   svg: InstaDirIcon,
  //   title: 'Send and Receive Instagram DMs within your inbox',
  // },
  // {
  //   label: 'Email',
  //   svg: MailIcon,
  //   title: 'Send and receive Email Message within your inbox',
  // },
  // {
  //   label: 'Snapchat',
  //   svg: Snap,
  //   title: 'Snapchat connection',
  // },
  // {
  //   label: 'Email',
  //   svg: File,
  //   title: '#EBF4FF',
  // },
  // {
  //   label: 'Email',
  //   svg: File,
  //   title: '#EBF4FF',
  // },
  // {
  //   label: 'Email',
  //   svg: File,
  //   title: '#EBF4FF',
  // },
];

export const filterOptions = [
  {
    item: 'All',
  },
  {
    item: 'Unread',
  },
  {
    item: 'Open',
  },
  {
    item: 'Starred',
  },
  {
    item: 'Ad Clicks',
  },
  {
    item: 'Assigned',
  },
];

export const themeOptions = [
  {
    item: 'System Default',
    value: 'system',
  },
  {
    item: 'Light',
    value: 'light',
  },
  {
    item: 'Dark',
    value: 'dark',
  },
];

export const sidebar = {};
