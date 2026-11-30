import {
  Arrow,
  Circle,
  Group,
  Line,
  Rect,
  RegularPolygon,
  Star,
  Image,
} from "react-konva";
import { Html, useImage } from "react-konva-utils";
import {
  LuCircle,
  LuImages,
  LuMessageCircleQuestion,
  LuSquare,
  LuStar,
  LuTriangle,
} from "react-icons/lu";
import { useState } from "react";
import { ActionButton } from "./ActionButton";

export const ShapePatternLoader = ({ url, children }) => {
  const [imgObj] = useImage(url || "");

  return children(imgObj);
};

export const ElementPanel = ({
  store,
  stageWidth,
  stageHeight,
  handleElementClick,
  activePanel,
}) => {
  return (
    <>
      {activePanel === "elements" && (
        <div
          style={{
            width: "200px",
            marginLeft: "-10px",
          }}
        >
          <h5 style={{ textAlign: "left", margin: "20px" }}>Shapes</h5>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "8px",
            }}
          >
            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("rect");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
              icon={<LuSquare size={80} fill="#a19f9f" stroke="#a19f9f" />}
            />

            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("circle");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
              icon={<LuCircle size={80} fill="#a19f9f" stroke="#a19f9f" />}
            />

            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("triangle");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
              icon={<LuTriangle size={80} fill="#a19f9f" stroke="#a19f9f" />}
            />

            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("star");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
              icon={<LuStar size={80} fill="#a19f9f" stroke="#a19f9f" />}
            />
          </div>

          <h5 style={{ textAlign: "left", margin: "20px" }}>Lines</h5>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "8px",
            }}
          >
            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("line");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
            >
              <svg width="100" height="100" viewBox="0 0 40 40">
                <line
                  x1="6"
                  y1="20"
                  x2="34"
                  y2="20"
                  stroke="#a19f9f"
                  strokeWidth={1}
                  strokeLinecap="round"
                />
              </svg>
            </ActionButton>
            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("dotted-line");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
            >
              <svg width="100" height="100" viewBox="0 0 40 40">
                <line
                  x1="6"
                  y1="20"
                  x2="34"
                  y2="20"
                  stroke="#a19f9f"
                  strokeDasharray="1,5"
                  strokeLinecap="round"
                />
              </svg>
            </ActionButton>
            <ActionButton
              variant="shapeIcon"
              store={store}
              onClick={(e) => {
                store.selectSidebarShape("arrow");
                store.addShape(stageWidth / 2, stageHeight / 2);
                handleElementClick(e);
              }}
            >
              <svg width="100" height="100" viewBox="0 0 40 40">
                <line
                  x1="4"
                  y1="20"
                  x2="32"
                  y2="20"
                  stroke="#a19f9f"
                  strokeLinecap="round"
                />
                <polygon points="32,16 38,20 32,24" fill="#a19f9f" />
              </svg>
            </ActionButton>
          </div>
        </div>
      )}
    </>
  );
};

export const ShapeLoader = ({
  store,
  selectedShapeId,
  setSelectedShapeId,
  setSelectedTemplateId,
  handleElementClick,
  handleCanvasOutsideClick,
  selectedShapeImageId,
  setSelectedShapeImageId,
  shapeImageRef,
  setSelectedElement,
  attachTransformer,
  shapeTransformerRef,
  shapeImageTransformerRef,
}) => {
  const [showToolTip, setShowToolTip] = useState(false);

  const handleShapeImageClick = (e, shapeId) => {
    e.cancelBubble = true;
    setSelectedShapeId(shapeId);
    setSelectedElement("shape");
    store.selectText(false);
    if (e.evt.shiftKey) {
      setSelectedShapeImageId(shapeId);
      attachTransformer(shapeTransformerRef, e.currentTraget);
    } else {
      setSelectedShapeImageId(null);
    }
    attachTransformer(
      e.evt.shiftKey ? shapeImageTransformerRef : null,
      e.currentTarget,
    );
  };

  const handleShapeSelect = (e, shapeId) => {
    if (selectedShapeImageId === shapeId) return;
    setSelectedTemplateId(shapeId);
    attachTransformer(shapeTransformerRef, e.currentTarget);
  };

  return (
    <>
      {store.shapes?.map((shape) => {
        const isSelected = selectedShapeId === shape.id;

        const baseProps = {
          key: shape.id,
          id: `shape-${shape.id}`,
          x: shape.x - 25,
          y: shape.y - 25,
          scaleX: shape.scaleX,
          scaleY: shape.scaleY,
          rotation: shape.rotation,
          fill: shape.fill,
          draggable: true,
          stroke: shape.fill,
          strokeWidth: shape.strokeWidth,
          hitStrokeWidth: 10,
          lineCap: "round",
          onClick: (e) => {
            e.cancelBubble = true;
            setSelectedShapeId(shape.id);
            setSelectedTemplateId(null);
            store.selectText(false);
            handleElementClick(e);
          },
          onDragEnd: (e) => {
            const node = e.target;

            store.updateShapeTransform(
              shape.id,
              node.x() + 25,
              node.y() + 25,
              node.scaleX(),
              node.scaleY(),
              node.rotation(),
            );
          },
          onTransformEnd: (e) => {
            const node = e.target;
            store.updateShapeTransform(
              shape.id,
              node.x() + 25,
              node.y() + 25,
              node.scaleX(),
              node.scaleY(),
              node.rotation(),
            );
          },
        };

        switch (shape.type) {
          case "line":
            return <Line {...baseProps} points={[0, 0, 500, 0]} />;

          case "dotted-line":
            return (
              <Line {...baseProps} points={[0, 0, 500, 0]} dash={[2, 8]} />
            );

          case "arrow":
            return (
              <Arrow
                {...baseProps}
                points={[0, 0, 500, 0]}
                pointerLength={10}
                pointerWidth={10}
              />
            );
        }

        return (
          <ShapePatternLoader key={shape.id} url={shape.imageObjectURL}>
            {(loadedImage) => {
              let width = shape.imageWidth;
              let height = shape.imageHeight;

              let clipX = 0;
              let clipY = 0;
              let clipWidth = width;
              let clipHeight = height;

              if (["circle", "triangle", "star"].includes(shape.type)) {
                clipX = -width / 2;
                clipY = -height / 2;
              }

              const clipFunc = (ctx) => {
                ctx.beginPath();

                if (shape.type === "rect") {
                  ctx.rect(0, 0, width, height);
                } else if (shape.type === "circle") {
                  ctx.arc(0, 0, width / 2, 0, Math.PI * 2);
                } else if (shape.type === "triangle") {
                  ctx.moveTo(0, -50);
                  ctx.lineTo(50, 50);
                  ctx.lineTo(-50, 50);
                  ctx.closePath();
                } else if (shape.type === "star") {
                  const outerRadius = 50;
                  const innerRadius = 25;

                  for (let i = 0; i < 10; i++) {
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const angle = (Math.PI / 5) * i - Math.PI / 2;

                    const x = Math.cos(angle) * radius;
                    const y = Math.sin(angle) * radius;

                    if (i === 0) {
                      ctx.moveTo(x, y);
                    } else {
                      ctx.lineTo(x, y);
                    }
                  }

                  ctx.closePath();
                }

                ctx.clip();
              };

              let initialScale = 1;
              let initialX = clipX;
              let initialY = clipY;

              if (loadedImage) {
                initialScale = Math.max(
                  clipWidth / loadedImage.width,
                  clipHeight / loadedImage.height,
                );

                initialX =
                  clipX + (clipWidth - loadedImage.width * initialScale) / 2;

                initialY =
                  clipY + (clipHeight - loadedImage.height * initialScale) / 2;
              }

              const imageScaleX = shape.imageScaleX || initialScale;

              const imageScaleY = shape.imageScaleY || initialScale;

              const imageX = shape.imageScaleX ? shape.imageX : initialX;

              const imageY = shape.imageScaleY ? shape.imageY : initialY;

              const shapeClick = (e) => {
                e.cancelBubble = true;

                setSelectedShapeId(shape.id);
                setSelectedShapeImageId(null);
                setSelectedElement("shape");
                setSelectedTemplateId(null);
                store.selectText(false);
                handleElementClick(e);
              };

              return (
                <Group
                  key={shape.id}
                  id={`shape-${shape.id}`}
                  x={shape.x}
                  y={shape.y}
                  scaleX={shape.scaleX}
                  scaleY={shape.scaleY}
                  rotation={shape.rotation}
                  draggable={selectedShapeImageId !== shape.id}
                  clipFunc={clipFunc}
                  onClick={(e) => {
                    e.cancelBubble = true;
                    handleCanvasOutsideClick(e);
                    shapeClick(e);
                    handleShapeSelect(e, shape.id);
                  }}
                  onDragEnd={(e) => {
                    const node = e.target;
                    store.updateShapeTransform(
                      shape.id,
                      node.x(),
                      node.y(),
                      node.scaleX(),
                      node.scaleY(),
                      node.rotation(),
                    );
                  }}
                  onTransformEnd={(e) => {
                    e.cancelBubble = true;
                    const node = e.target;
                    store.updateShapeTransform(
                      shape.id,
                      node.x(),
                      node.y(),
                      node.scaleX(),
                      node.scaleY(),
                      node.rotation(),
                    );
                  }}
                >
                  {shape.type === "rect" && (
                    <Rect
                      width={shape.imageWidth}
                      height={shape.imageHeight}
                      fill={loadedImage ? "transparent" : shape.fill}
                      stroke={shape.fill}
                      strokeWidth={shape.strokeWidth}
                    />
                  )}
                  {shape.type === "circle" && (
                    <Circle
                      x={0}
                      y={0}
                      radius={width / 2}
                      fill={loadedImage ? "transparent" : shape.fill}
                    />
                  )}

                  {shape.type === "triangle" && (
                    <RegularPolygon
                      x={0}
                      y={0}
                      sides={3}
                      radius={50}
                      fill={loadedImage ? "transparent" : shape.fill}
                    />
                  )}
                  {shape.type === "star" && (
                    <Star
                      x={0}
                      y={0}
                      numPoints={5}
                      innerRadius={25}
                      outerRadius={50}
                      fill={loadedImage ? "transparent" : shape.fill}
                    />
                  )}

                  {loadedImage && (
                    <Image
                      id={`shape-image-${shape.id}`}
                      image={loadedImage}
                      x={imageX}
                      y={imageY}
                      width={loadedImage.width}
                      height={loadedImage.height}
                      scaleX={imageScaleX}
                      scaleY={imageScaleY}
                      draggable={selectedShapeImageId === shape.id}
                      onClick={(e) => {
                        e.cancelBubble = true;
                        handleShapeImageClick(e, shape.id);
                        setSelectedTemplateId(null);
                        store.selectText(false);
                      }}
                      onDragEnd={(e) => {
                        e.cancelBubble = true;
                        const node = e.target;
                        store.updateShapeInnerImageTransform(
                          shape.id,
                          node.x(),
                          node.y(),
                          node.scaleX(),
                          node.scaleY(),
                        );
                      }}
                      onTransformEnd={(e) => {
                        e.cancelBubble = true;
                        const node = e.target;
                        store.updateShapeInnerImageTransform(
                          shape.id,
                          node.x(),
                          node.y(),
                          node.scaleX(),
                          node.scaleY(),
                        );
                      }}
                    />
                  )}

                  {isSelected && (
                    <Html
                      divProps={{
                        style: {
                          position: "absolute",
                          left: `${shape.type === "rect" ? 0 : -50}px`,
                          top: "-85px",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          pointerEvents: "auto",
                          zIndex: 9999,
                        },
                      }}
                    >
                      <div style={{ display: "flex", gap: "6px" }}>
                        <ActionButton
                          variant="shapeImageIcon"
                          store={store}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedShapeId(shape.id);
                            setSelectedShapeImageId(shape.id);
                            shapeImageRef.current?.click();
                          }}
                          icon={<LuImages size={16} />}
                        />

                        <ActionButton
                          variant="shapeImageIcon"
                          store={store}
                          onClick={() => setShowToolTip((prev) => !prev)}
                          icon={<LuMessageCircleQuestion size={16} />}
                        />
                        <div
                          style={{
                            position: "relative",
                            display: "inline-block",
                          }}
                        >
                          {showToolTip && (
                            <div
                              style={{
                                position: "absolute",
                                top: 0,
                                right: 0,
                                left: "10px",
                                width: "220px",
                                padding: "10px",
                                background: "transparent",
                                color: "#0a0a0a",
                                fontSize: "12px",
                                lineHeight: "1.5",
                                borderRadius: "8px",
                              }}
                            >
                              Click Shift + Image to select and transform the
                              picture within the shape.
                            </div>
                          )}
                        </div>
                      </div>
                    </Html>
                  )}
                </Group>
              );
            }}
          </ShapePatternLoader>
        );
      })}
    </>
  );
};
