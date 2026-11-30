import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { LuMenu, LuTrash2 } from "react-icons/lu";
import { ActionButton } from "./ActionButton";

export const Header = ({
  store,
  stickerType,
  handleTemplateSelect,
  detectedColor,
  selectedShapeId,
  selectedShape,
  selectedLine,
  selectedTemplateId,
  selectedElement,
  handleDeleteSelected,
  setZoom,
  zoom,
}) => {
  const [showStrokeWidth, setShowStrokeWidth] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  return (
    <>
      <header
        style={{
          height: "65px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          background: "#fff",
          borderBottom: "1px solid #ddd",
          boxSizing: "border-box",
        }}
      >
        <select
          id="stickerType"
          value={stickerType}
          style={{
            fontSize: "16px",
            outline: "none",
            padding: "5px 8px",
            width: "auto",
            minWidth: "220px",
            border: "none",
            background: "#fff",
          }}
          onChange={(e) => handleTemplateSelect(e.target.value)}
        >
          <option value="logo-sticker">Logo Sticker (64 * 34 mm)</option>
          <option value="nametag">Name Tags (100 *44.15 mm)</option>
        </select>

        <div style={{ padding: "20px", position: "relative" }}>
          {detectedColor && (
            <span
              onClick={() => setShowColorPicker((prev) => !prev)}
              style={{
                backgroundColor: detectedColor,
                display: "inline-block",
                width: "40px",
                height: "40px",
                borderRadius: "8px",
                border: "1px solid #ccc",
              }}
            />
          )}
          {showColorPicker && detectedColor && (
            <div
              style={{
                position: "absolute",
                top: "50px",
                left: "0",
                zIndex: 9999,
                padding: "25px",
                margin: "10px",
              }}
            >
              <HexColorPicker
                color={detectedColor}
                onChange={(color) => {
                  if (selectedShapeId) {
                    store.updateShapeColor(selectedShapeId, color);
                  } else {
                    store.setBackgroundColor(color);
                  }
                }}
                style={{ width: "100%", height: "180px" }}
              />
              <div style={{ width: "250px" }} />
            </div>
          )}
        </div>

        {selectedShape && selectedLine && (
          <div style={{ position: "relative", marginLeft: "5px" }}>
            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={() => setShowStrokeWidth((prev) => !prev)}
              icon={<LuMenu size={24}></LuMenu>}
            ></ActionButton>

            {showStrokeWidth && (
              <div
                style={{
                  position: "absolute",
                  top: "45px",
                  left: "0",
                  width: "200px",
                  padding: "10px",
                  background: "#fff",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
                  zIndex: 9999,
                }}
              >
                <label style={{ fontSize: "14px", textAlign: "left" }}>
                  Stroke Width: {selectedShape.strokeWidth}px
                </label>

                <input
                  type="range"
                  min="0"
                  max="20"
                  value={selectedShape.strokeWidth}
                  onChange={(e) =>
                    store.setShapeStroke(
                      selectedShapeId,
                      Number(e.target.value),
                    )
                  }
                  style={{ width: "100%", marginTop: "10px" }}
                />
              </div>
            )}
          </div>
        )}

        <ActionButton
          variant="shapeIcon"
          store={store}
          onClick={handleDeleteSelected}
          disabled={!selectedShapeId && !selectedTemplateId && !selectedElement}
          icon={<LuTrash2 size={22} />}
        />

        <div style={{ display: "flex", gap: "10px", marginLeft: "auto" }}>
          <ActionButton
            variant="textIcon"
            onClick={() => setZoom((z) => Math.max(0.25, z / 1.1))}
          >
            -
          </ActionButton>

          <span>{Math.round(zoom * 100)}%</span>

          <ActionButton
            variant="textIcon"
            onClick={() => setZoom((z) => Math.min(5, z * 1.1))}
          >
            +
          </ActionButton>

          <ActionButton variant="textIcon" onClick={() => setZoom(1)}>
            Reset
          </ActionButton>
        </div>
      </header>
    </>
  );
};
