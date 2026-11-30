import { HexColorInput, HexColorPicker } from "react-colorful";
import { ActionButton } from "./ActionButton";

export const BackgroundColorPanel = ({ store, activePanel }) => {
  const backgroundColors = [
    "#ffffff",
    "#000000",
    "#FF0000",
    "#d3d3fe",
    "#f3f394",
    "#2cd207b7",
    "#f9a8d4",
    "#aad9f4",
  ];
  return (
    <>
      {activePanel === "background" && (
        <div>
          <h4 style={{ marginBottom: "15px" }}>Background Color</h4>
          <HexColorPicker
            color={store.backgroundColor}
            onChange={(color) => store.setBackgroundColor(color)}
            style={{ width: "100%", height: "180px" }}
          />
          <div style={{ marginTop: "15px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                marginBottom: "5px",
              }}
            >
              HEX Color
            </label>
            <HexColorInput
              color={store.backgroundColor}
              onChange={(color) => store.setBackgroundColor(color)}
              prefixed
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                boxSizing: "border-box",
                outline: "none",
              }}
            />
            <h4 style={{ marginTop: "20px", marginBottom: "10px" }}>
              Preset Colors
            </h4>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "8px",
            }}
          >
            {backgroundColors.map((color) => (
              <ActionButton
                key={color}
                title={color}
                color={color}
                store={store}
                onClick={() => store.setBackgroundColor(color)}
                variant="bg"
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
