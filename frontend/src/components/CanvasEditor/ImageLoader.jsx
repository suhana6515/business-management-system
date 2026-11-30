import { forwardRef } from "react";
import { Group, Image } from "react-konva";
import { useImage } from "react-konva-utils";

const URLImage = forwardRef(
  (
    {
      url,
      x,
      y,
      imageWidth,
      imageHeight,
      onSelect,
      onDragEnd,
      onTransformEnd,
      imageRef,
    },
    ref,
  ) => {
    const [image] = useImage(url);

    if (!image) return null;

    return (
      <Group
        ref={ref}
        x={x}
        y={y}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        draggable
        onDragEnd={(e) => {
          onDragEnd?.(e.target.x(), e.target.y());
        }}
        onTransformEnd={(e) => {
          const node = e.target;

          const newWidth = imageWidth * node.scaleX();
          const newHeight = imageHeight * node.scaleY();

          const newX = node.x();
          const newY = node.y();

          node.scaleX(1);
          node.scaleY(1);

          onTransformEnd?.(newX, newY, newWidth, newHeight);
        }}
      >
        <Image
          ref={imageRef}
          image={image}
          width={imageWidth}
          height={imageHeight}
        />
      </Group>
    );
  },
);

export const ImageLoader = ({
  store,
  imageRef,
  setSelectedElement,
  setSelectedTemplateId,
  attachTransformer,
  transformerRef,
}) => {
  const handleImageSelect = () => {
    setSelectedElement("image");
    attachTransformer(transformerRef, imageRef.current);
  };
  return (
    <>
      {store.imageObjectURL && (
        <URLImage
          ref={imageRef}
          x={store.x}
          y={store.y}
          frameWidth={store.width}
          imageWidth={store.imageWidth}
          imageHeight={store.imageHeight}
          url={store.imageObjectURL}
          onSelect={(e) => {
            setSelectedElement("image");
            store.selectText(false);
            setSelectedTemplateId(null);
            handleImageSelect(e);
          }}
          onDragEnd={(x, y) => {
            store.updateImageTransform(
              x,
              y,
              store.imageWidth,
              store.imageHeight,
            );
          }}
          onTransformEnd={(x, y, width, height) => {
            store.updateImageTransform(x, y, width, height);
          }}
        />
      )}
    </>
  );
};
