import { BlockColor } from "@/app/(main)/links/design/types/block";
import ColorPicker from "./ColorPicker";

type BadgeColorPickerProps = {
  color?: BlockColor | string;
  onChange: (color: BlockColor | string) => void;
};

export default function BadgeColorPicker({
  color,
  onChange,
}: BadgeColorPickerProps) {
  return <ColorPicker color={color} onChange={onChange} />;
}
