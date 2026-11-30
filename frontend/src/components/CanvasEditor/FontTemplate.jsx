import { Group, Text } from "react-konva";
import { Html } from "react-konva-utils";
import { ActionButton } from "./ActionButton";

export const FontTemplatePanel = ({ store, activePanel }) => {
  const fontTemplates = [
    {
      id: "elegant",
      name: "Elegant Serif",
      texts: [
        {
          value: "Beautiful",
          x: 0,
          y: 0,
          fontFamily: "Georgia",
          fontSize: 36,
          fontStyle: "italic",
          fill: "#342c27",
        },
        {
          value: "MOMENTS",
          x: 0,
          y: 45,
          fontFamily: "Arial",
          fontSize: 22,
          fontStyle: "bold",
          fill: "#977a56",
        },
      ],
    },
    {
      id: "sale",
      name: "Bold Sale",
      texts: [
        {
          value: "BIG SALE",
          x: 0,
          y: 0,
          fontFamily: "Montserrat",
          fontSize: 42,
          fontStyle: "bold",
          fill: "#202e45",
        },
        {
          value: "UP TO 50% OFF",
          x: 5,
          y: 55,
          fontFamily: "Roboto",
          fontSize: 18,
          fontStyle: "normal",
          fill: "#e09a32",
        },
      ],
    },
  ];
  return (
    <>
      {activePanel === "fontCombinations" && (
        <div>
          {fontTemplates.map((template) => (
            <ActionButton
              key={template.id}
              store={store}
              onClick={() => store.addTextTemplate(template)}
              variant="textTemplate"
            >
              <strong>{template.name}</strong>
              {template.texts.map((text, index) => (
                <div
                  key={index}
                  style={{
                    fontFamily: text.fontFamily,
                    fontSize: Math.min(text.fontSize, 24),
                    fontStyle: text.fontStyle,
                    color: text.fill,
                  }}
                >
                  {text.value}
                </div>
              ))}
            </ActionButton>
          ))}
        </div>
      )}
    </>
  );
};

export const FontTemplateTool = ({
  store,
  editingTemplateTextId,
  setSelectedTemplateId,
  setEditingTemplateTextId,
  setSelectedShapeId,
  setSelectedShapeImageId,
  setSelectedElement,
  templateTransformerRef,
  attachTransformer,
}) => {
  const handleTemplateSelect = (e, selectedTemplateId) => {
    setSelectedTemplateId(selectedTemplateId);
    attachTransformer(templateTransformerRef, e.currentTarget);
  };
  return (
    <>
      {store.textGroups.map((group) => (
        <Group
          key={group.id}
          id={String(group.id)}
          x={group.x}
          y={group.y}
          draggable={!editingTemplateTextId}
          onClick={(e) => {
            e.cancelBubble = true;
            setSelectedTemplateId(group.id);
            setSelectedShapeId(null);
            setSelectedShapeImageId(null);
            setSelectedElement(null);
            store.selectText(false);
            handleTemplateSelect(e, group.id);
          }}
          onDragEnd={(e) => {
            store.updateTextGroupPosition(group.id, e.target.x(), e.target.y());
          }}
        >
          {group.texts.map((text) => (
            <Text
              key={text.id}
              x={text.x}
              y={text.y}
              text={text.value}
              fontSize={text.fontSize}
              fontStyle={text.fontStyle}
              fontFamily={text.fontFamily}
              fill={text.fill}
              onDblClick={(e) => {
                e.cancelBubble = true;
                setSelectedTemplateId(null);
                setEditingTemplateTextId({
                  groupId: group.id,
                  textId: text.id,
                  node: e.target,
                });
              }}
              visible={
                !(
                  editingTemplateTextId?.groupId === group.id &&
                  editingTemplateTextId?.textId === text.id
                )
              }
            />
          ))}
        </Group>
      ))}

      {editingTemplateTextId &&
        (() => {
          const { groupId, textId, node } = editingTemplateTextId;

          const group = store.textGroups.find((g) => g.id === groupId);

          const text = group?.texts.find((t) => t.id === textId);

          if (!text) return null;

          const position = node.getAbsolutePosition();
          const stage = node.getStage();
          const stagePosition = stage.getAbsolutePosition();
          const stageScale = stage.scaleX();

          const x = (position.x - stagePosition.x) / stageScale;
          const y = (position.y - stagePosition.y) / stageScale;

          return (
            <Html>
              <textarea
                autoFocus
                defaultValue={text.value}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  fontFamily: text.fontFamily,
                  fontSize:
                    (text.fontSize * node.getAbsoluteScale().x) / stageScale,
                  fontStyle: text.fontStyle.includes("italic")
                    ? "italic"
                    : "normal",
                  fontWeight: text.fontStyle.includes("bold")
                    ? "bold"
                    : "normal",
                  color: text.fill,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  resize: "none",
                  minWidth: "150px",
                  minHeight: "50px",
                  padding: 0,
                  margin: 0,
                  overflow: "hidden",
                }}
                onChange={(e) => {
                  store.updateTemplateText(groupId, textId, e.target.value);
                }}
                onBlur={() => setEditingTemplateTextId(null)}
              />
            </Html>
          );
        })()}
    </>
  );
};
