import { useCallback } from "react";
import { Html } from "react-konva-utils";
import RichText from "./RichText";
import { Text } from "react-konva";
import { observer } from "mobx-react-lite";

export const TextTool = observer(
  ({
    store,
    setSelectedElement,
    handleElementClick,
    setSelectedTemplateId,
    setSelectedShapeId,
    setEditingNode,
    editingNode,
    textRef,
    attachTransformer,
    transformerRef,
  }) => {
    const handleTextEdit = useCallback(
      (e) => {
        e.cancelBubble = true;
        attachTransformer(transformerRef, null);

        setSelectedElement(null);
        setEditingNode(e.target);
        store.startEditing();
      },
      [
        store,
        setSelectedElement,
        setEditingNode,
        attachTransformer,
        transformerRef,
      ],
    );

    const handleTextCommit = useCallback(
      (value, style, html) => {
        store.commitText(value, style, html);
        setEditingNode(null);
        setSelectedElement("text");
      },
      [store, setEditingNode, setSelectedElement],
    );

    const handleTextCancel = useCallback(() => {
      store.cancelEditing();
      setEditingNode(null);
      setSelectedElement("text");
    }, [store, setEditingNode, setSelectedElement]);

    const handleTextSelect = () => {
      setSelectedElement("text");
      if (!store.isEditing) {
        attachTransformer(transformerRef, textRef.current);
      }
    };

    return (
      <>
        {store.showText && (
          <>
            <Text
              ref={textRef}
              x={store.text.x}
              y={store.text.y}
              width={store.text.width}
              lineHeight={0.8}
              text={store.text.value}
              fontSize={store.text.fontSize}
              fontStyle={store.text.fontStyle}
              fontFamily={store.text.fontFamily}
              textDecoration={store.text.textDecoration}
              fill={store.text.fill}
              opacity={0}
              visible={!store.isEditing}
              draggable={!store.isEditing}
              onClick={(e) => {
                e.cancelBubble = true;
                store.selectText(true);
                setSelectedElement("text");
                handleElementClick(e);
                setSelectedTemplateId(null);
                setSelectedShapeId(null);
                handleTextSelect(e);
              }}
              onDblClick={handleTextEdit}
              onDragMove={(e) =>
                store.updateTextPosition(e.target.x(), e.target.y())
              }
              onTransformEnd={() => {
                const node = textRef.current;

                if (!node) return;

                const width = Math.max(30, node.width() * node.scaleX());

                node.scaleX(1);
                node.scaleY(1);

                store.updateTextTransform(node.x(), node.y(), width);
              }}
            />
            {!store.isEditing && (
              <Html>
                <div
                  style={{
                    position: "absolute",
                    left: store.text.x,
                    top: store.text.y,
                    width: store.text.width,
                    fontSize: store.text.fontSize,
                    fontFamily: store.text.fontFamily,
                    color: store.text.fill,
                    pointerEvents: "none",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: store.text.richHtml || store.text.value,
                  }}
                />
              </Html>
            )}
          </>
        )}

        {store.isEditing && editingNode && (
          <Html>
            <RichText
              key="rich-text-editor"
              textNode={editingNode}
              richHtml={store.text.richHtml}
              onCommit={handleTextCommit}
              onCancel={handleTextCancel}
            />
          </Html>
        )}
      </>
    );
  },
);
