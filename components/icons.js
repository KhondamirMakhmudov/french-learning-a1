// Menyu uchun ikonkalar to'plami (admin panelda tanlanadi)
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import StyleOutlined from '@mui/icons-material/StyleOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import HearingOutlined from '@mui/icons-material/HearingOutlined';
import TagOutlined from '@mui/icons-material/TagOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import TranslateOutlined from '@mui/icons-material/TranslateOutlined';
import QuizOutlined from '@mui/icons-material/QuizOutlined';
import StarOutline from '@mui/icons-material/StarOutline';
import ShuffleRounded from '@mui/icons-material/ShuffleRounded';
import LinkRounded from '@mui/icons-material/LinkRounded';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import HeadphonesOutlined from '@mui/icons-material/HeadphonesOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';

export const ICONS = {
  home: HomeOutlined, book: MenuBookOutlined, cards: StyleOutlined, edit: EditOutlined, test: FactCheckOutlined,
  hearing: HearingOutlined, tag: TagOutlined, error: ErrorOutlineOutlined, search: SearchOutlined, school: SchoolOutlined,
  translate: TranslateOutlined, quiz: QuizOutlined, star: StarOutline, shuffle: ShuffleRounded, link: LinkRounded,
  info: InfoOutlined, headphones: HeadphonesOutlined, chat: ChatOutlined,
};
export const Icon = ({ name, ...p }) => { const C = ICONS[name] || LinkRounded; return <C {...p} />; };
