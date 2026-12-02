import { useState, useRef, useEffect, useCallback } from "react";
import { Stage, Layer, Transformer, Text, Rect, Line } from "react-konva";
import { Html } from "react-konva-utils";
import { observer } from "mobx-react-lite";
import RichText from "./RichText";
import { editorStore } from "../../stores/editorStore";
import { nametagTemplate } from "./NametagTemplate";
import {
  MM_TO_PX,
  getCanvasDimensions,
} from "../CanvasEditor/CanvasDimensions";
import { ElementPanel, ShapeLoader } from "./ShapeLoader";
import { FontTemplatePanel, FontTemplateTool } from "./FontTemplate";
import { ImageLoader } from "./ImageLoader";
import { Sidebar } from "./SideBar";
import { Header } from "./Header";
import { TextTool } from "./Text";
import { BackgroundColorPanel } from "./BackgroundColor";

const StickerEditor = observer(() => {
  const store = editorStore;

  const [editingNode, setEditingNode] = useState(null);
  const [selectedElement, setSelectedElement] = useState(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [editingTemplateTextId, setEditingTemplateTextId] = useState(null);
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [templateElements, setTemplateElements] = useState([]);
  const [stickerType, setStickerType] = useState(
    () => store.activeTemplate || "logo-sticker",
  );
  const [editingNametagId, setEditingNametagId] = useState(null);
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [detectedColor, setDetectedColor] = useState("");
  const [selectedShapeImageId, setSelectedShapeImageId] = useState(null);

  const finalScale = fitScale * zoom;

  const stageRef = useRef(null);
  const textRef = useRef(null);
  const transformerRef = useRef(null);
  const imageRef = useRef(null);
  const imageTransformerRef = useRef(null);
  const templateTransformerRef = useRef(null);
  const containerRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const shapeTransformerRef = useRef(null);
  const shapeImageRef = useRef(null);
  const shapeImageTransformerRef = useRef(null);

  const dimension = getCanvasDimensions(stickerType);
  const stageWidth = dimension.width * MM_TO_PX;
  const stageHeight = dimension.height * MM_TO_PX;

  const resizeAnchors = [
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "middle-left",
    "middle-right",
    "top-center",
    "bottom-center",
  ];

  const handleElementClick = (e) => {
    const clickedColor = e.target.getAttr("fill");

    setDetectedColor(
      clickedColor && clickedColor !== "transparent"
        ? clickedColor
        : store.backgroundColor,
    );
  };

  const handleElementSelect = (e) => {
    if (!store.selectedSidebarShape) return;

    const stage = e.target.getStage();
    const pointerPosition = stage.getPointerPosition();

    const x = pointerPosition.x / finalScale;
    const y = pointerPosition.y / finalScale;

    store.addShape(x, y);
  };

  const handleTemplateSelect = (value) => {
    store.switchTemplate(value);
    setStickerType(value);

    setEditingNametagId(null);
    setEditingTemplateTextId(null);
    setSelectedTemplateId(null);
    setSelectedElement(null);
    setEditingNode(null);

    if (value === "logo-sticker") {
      setTemplateElements([]);
    } else if (value === "nametag") {
      setTemplateElements(structuredClone(nametagTemplate.elements));
    }
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        store.setImageObjectURL(reader.result);
        setSelectedElement("image");
        store.selectText(false);
      }
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleShapeImageUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file || !selectedShapeId) return;

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        store.updateShapeImage(selectedShapeId, reader.result);
        setSelectedShapeImageId(null);
        setSelectedElement("shape");
      }
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleDeleteSelected = () => {
    if (selectedShapeImageId) {
      store.removeShapeImageOption(selectedShapeImageId);
      setSelectedShapeImageId(null);
    } else if (selectedShapeId) {
      store.deleteShape(selectedShapeId);
      setSelectedShapeId(null);
    } else if (selectedTemplateId) {
      store.deleteTemplateText(selectedTemplateId);
      setSelectedTemplateId(null);
    } else if (selectedElement === "text") {
      setEditingNode(null);
      setSelectedElement(null);
      store.deleteText();
    } else if (selectedElement === "image") {
      setSelectedElement(null);
      store.deleteImage();
      setSelectedShapeImageId(null);
    }
  };

  const handleCanvasOutsideClick = (e) => {
    if (store.isEditing) return;

    const clickedOnStage = e.target === e.target.getStage();

    const clickedOnBackground = e.target.name() === "sticker-background";

    if (clickedOnStage || clickedOnBackground) {
      store.selectText(false);
      setSelectedElement(null);
      setSelectedTemplateId(null);
      setSelectedShapeId(null);
      setSelectedShapeImageId(null);

      attachTransformer(transformerRef, null);
      attachTransformer(imageTransformerRef, null);
      attachTransformer(templateTransformerRef, null);
      attachTransformer(shapeTransformerRef, null);
      attachTransformer(shapeImageTransformerRef, null);
      return;
    }
  };

  const handleWheel = (e) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;

    setZoom((prevZoom) => {
      const newZoom =
        e.evt.deltaY < 0 ? prevZoom * scaleBy : prevZoom / scaleBy;

      return Math.max(0.25, Math.min(newZoom, 5));
    });
  };

  const handleNametagTextCommit = useCallback(
    (newText, newStyle, html) => {
      setTemplateElements((prev) =>
        prev.map((element) =>
          element.id === editingNametagId
            ? {
                ...element,
                text: newText,
                fontSize: newStyle.fontSize,
                fontStyle: newStyle.fontStyle,
                fontFamily: newStyle.fontFamily,
                textDecoration: newStyle.textDecoration,
                fill: newStyle.fontColor || element.fill,
                richHtml: html,
              }
            : element,
        ),
      );

      setEditingNode(null);
      setEditingNametagId(null);
    },
    [editingNametagId],
  );

  const selectedShape = store.shapes.find(
    (shape) => shape.id === selectedShapeId,
  );

  const selectedLine =
    selectedShape &&
    ["line", "dotted-line", "arrow"].includes(selectedShape.type);

  const attachTransformer = (transformerRef, node) => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    transformer.nodes(node ? [node] : []);
    transformer.forceUpdate();
    transformer.getLayer()?.batchDraw();
  };

  useEffect(() => {
    store.saveCurrentTemplate();
  });

  useEffect(() => {
    if (stickerType === "nametag") {
      setTemplateElements(structuredClone(nametagTemplate.elements));
    } else {
      setTemplateElements([]);
    }
  }, []);

  useEffect(() => {
    const container = canvasContainerRef.current;

    if (!container) return;

    const updateScale = () => {
      const availableWidth = container.clientWidth - 40;
      const availableHeight = container.clientHeight - 40;

      const scaleX = availableWidth / stageWidth;
      const scaleY = availableHeight / stageHeight;

      setFitScale(Math.max(0.01, Math.min(scaleX, scaleY, 1)));
    };

    const resizeObserver = new ResizeObserver(updateScale);

    resizeObserver.observe(container);
    updateScale();

    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        width: "100%",
        height: "calc(100vh - 105px)",
        overflow: "hidden",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <input
        type="file"
        ref={shapeImageRef}
        onChange={handleShapeImageUpload}
        style={{ display: "none" }}
        accept="image/*"
      />
      <Sidebar
        store={store}
        stickerType={stickerType}
        handleUpload={handleUpload}
        activePanel={activePanel}
        onChange={setActivePanel}
        setSelectedElement={setSelectedElement}
      />

      {activePanel && (
        <div
          style={{
            width: "250px",
            minWidth: "250px",
            padding: "20px",
            background: "#fff",
            borderRight: "1px solid #ddd",
            boxSizing: "border-box",
            overflowY: "auto",
          }}
        >
          <FontTemplatePanel store={store} activePanel={activePanel} />
          <BackgroundColorPanel store={store} activePanel={activePanel} />
          <ElementPanel
            store={store}
            activePanel={activePanel}
            stageWidth={stageWidth}
            stageHeight={stageHeight}
            handleElementClick={handleElementClick}
          />
        </div>
      )}

      <main
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden",
        }}
      >
        <Header
          store={store}
          stickerType={stickerType}
          handleTemplateSelect={handleTemplateSelect}
          detectedColor={detectedColor}
          selectedShapeId={selectedShapeId}
          selectedShape={selectedShape}
          selectedLine={selectedLine}
          selectedTemplateId={selectedTemplateId}
          selectedElement={selectedElement}
          handleDeleteSelected={handleDeleteSelected}
          setZoom={setZoom}
          zoom={zoom}
        />
        <div
          ref={canvasContainerRef}
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            background: "#f0f0f0",
          }}
        >
          <div
            style={{
              width: stageWidth * finalScale,
              height: stageHeight * finalScale,
              flexShrink: 0,
            }}
          >
            <Stage
              ref={stageRef}
              width={stageWidth * finalScale}
              height={stageHeight * finalScale}
              scaleX={finalScale}
              scaleY={finalScale}
              onWheel={handleWheel}
              onMouseDown={handleCanvasOutsideClick}
              style={{ background: "#fff" }}
            >
              <Layer>
                <Rect
                  name="sticker-background"
                  width={stageWidth}
                  height={stageHeight}
                  fill={store.backgroundColor}
                  onClick={(e) => {
                    setSelectedShapeId(null);
                    handleElementSelect(e);
                    handleElementClick(e);
                  }}
                />

                <ImageLoader
                  store={store}
                  x={store.x}
                  y={store.y}
                  imageRef={imageRef}
                  attachTransformer={attachTransformer}
                  transformerRef={imageTransformerRef}
                  setSelectedElement={setSelectedElement}
                  setSelectedTemplateId={setSelectedTemplateId}
                />
                <Transformer
                  ref={imageTransformerRef}
                  keepRatio
                  enabledAnchors={resizeAnchors}
                />

                <TextTool
                  store={store}
                  textRef={textRef}
                  setSelectedElement={setSelectedElement}
                  handleElementClick={handleElementClick}
                  setSelectedTemplateId={setSelectedTemplateId}
                  setSelectedShapeId={setSelectedShapeId}
                  setEditingNode={setEditingNode}
                  editingNode={editingNode}
                  attachTransformer={attachTransformer}
                  transformerRef={transformerRef}
                />

                <Transformer
                  ref={transformerRef}
                  enabledAnchors={resizeAnchors}
                />

                <FontTemplateTool
                  store={store}
                  editingTemplateTextId={editingTemplateTextId}
                  setEditingTemplateTextId={setEditingTemplateTextId}
                  setSelectedTemplateId={setSelectedTemplateId}
                  setSelectedShapeId={setSelectedShapeId}
                  setSelectedShapeImageId={setSelectedShapeImageId}
                  setSelectedElement={setSelectedElement}
                  attachTransformer={attachTransformer}
                  templateTransformerRef={templateTransformerRef}
                />
                <Transformer ref={templateTransformerRef} keepRatio />

                <ShapeLoader
                  store={store}
                  selectedShapeId={selectedShapeId}
                  setSelectedShapeId={setSelectedShapeId}
                  setSelectedTemplateId={setSelectedTemplateId}
                  handleElementClick={handleElementClick}
                  handleCanvasOutsideClick={handleCanvasOutsideClick}
                  selectedShapeImageId={selectedShapeImageId}
                  setSelectedShapeImageId={setSelectedShapeImageId}
                  shapeImageRef={shapeImageRef}
                  setSelectedElement={setSelectedElement}
                  attachTransformer={attachTransformer}
                  shapeTransformerRef={shapeTransformerRef}
                  shapeImageTransformerRef={shapeImageTransformerRef}
                />

                <Transformer
                  ref={shapeTransformerRef}
                  rotateEnabled
                  enabledAnchors={resizeAnchors}
                  boundBoxFunc={(oldBox, newBox) => {
                    if (newBox.width < 10 || newBox.height < 10) return oldBox;
                    return newBox;
                  }}
                />

                <Transformer
                  ref={shapeImageTransformerRef}
                  rotateEnabled
                  enabledAnchors={resizeAnchors}
                />

                {templateElements.map((element) => {
                  if (element.type === "text") {
                    const isEditing = editingNametagId === element.id;

                    return (
                      <Text
                        key={element.id}
                        {...element}
                        draggable={!isEditing}
                        visible={!isEditing}
                        onClick={(e) => {
                          handleElementClick(e);
                        }}
                        onDblClick={(e) => {
                          e.cancelBubble = true;
                          setEditingNametagId(element.id);
                          setEditingNode(e.target);
                        }}
                        onDragEnd={(e) => {
                          setTemplateElements((prev) =>
                            prev.map((item) =>
                              item.id === element.id
                                ? {
                                    ...item,
                                    x: e.target.x(),
                                    y: e.target.y(),
                                  }
                                : item,
                            ),
                          );
                        }}
                      />
                    );
                  }

                  if (element.type === "line") {
                    return <Line key={element.id} {...element} draggable />;
                  }

                  return null;
                })}

                {editingNametagId &&
                  editingNode &&
                  (() => {
                    const element = templateElements.find(
                      (e) => e.id === editingNametagId,
                    );

                    if (!element) return null;

                    return (
                      <Html>
                        <RichText
                          key={`nametag-rich-text-${editingNametagId}`}
                          textNode={editingNode}
                          richHtml={element.richHtml}
                          onCommit={handleNametagTextCommit}
                        />
                      </Html>
                    );
                  })()}
              </Layer>
            </Stage>
          </div>
        </div>
      </main>
    </div>
  );
});

export default StickerEditor;
