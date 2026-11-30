import {
  LuFileText,
  LuImages,
  LuLayoutTemplate,
  LuPaintBucket,
  LuShapes,
} from "react-icons/lu";
import { ActionButton } from "./ActionButton";
import { useRef } from "react";

export const Sidebar = ({
  store,
  handleUpload,
  setSelectedElement,
  stickerType,
  activePanel,
  onChange,
}) => {
  const fileInputRef = useRef(null);
  return (
    <>
      <aside
        style={{
          width: "100px",
          minWidth: "150px",
          padding: "20px",
          background: "#fff",
          borderRight: "1px solid #ddd",
          boxSizing: "border-box",
        }}
      >
        <label style={{ cursor: "pointer" }}>
          <ActionButton
            store={store}
            variant="sidebar"
            onClick={() => fileInputRef.current.click()}
            icon={<LuImages size={24} />}
            label="Image"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            style={{ display: "none" }}
          />
        </label>

        <ActionButton
          store={store}
          onClick={() => {
            store.showTextElement();
            store.selectText(true);
            setSelectedElement("text");
          }}
          variant="sidebar"
          icon={<LuFileText size={24} />}
          label="Edit Text"
        />

        {stickerType === "logo-sticker" ? (
          <ActionButton
            store={store}
            onClick={() =>
              onChange(
                activePanel === "fontCombinations" ? null : "fontCombinations",
              )
            }
            variant="sidebar"
            icon={<LuLayoutTemplate size={24} />}
            label="Templates"
          />
        ) : null}

        <ActionButton
          store={store}
          onClick={() =>
            onChange(activePanel === "background" ? null : "background")
          }
          variant="sidebar"
          icon={<LuPaintBucket size={24} />}
          label="Background"
        />

        <ActionButton
          store={store}
          onClick={() =>
            onChange(activePanel === "elements" ? null : "elements")
          }
          variant="sidebar"
          icon={<LuShapes size={24} />}
          label="Elements"
        />
      </aside>
    </>
  );
};
