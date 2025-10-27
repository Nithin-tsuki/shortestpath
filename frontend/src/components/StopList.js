import React, { useState } from "react";
import { TrashIcon } from "./icons/TrashIcon";
import { RouteIcon } from "./icons/RouteIcon";
import { SpinnerIcon } from "./icons/SpinnerIcon";

const StopItem = ({
  stop,
  index,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  return (
    <li
      draggable
      onDragStart={(e) => onDragStart(e, stop)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, stop)}
      className="flex items-center justify-between p-3 bg-gray-800 rounded-md border border-gray-700 cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center">
        <span className="text-gray-400 font-mono text-sm w-8">{index + 1}.</span>
        <p className="text-white">{stop.address}</p>
      </div>
      <button
        onClick={() => onRemove(stop.id)}
        className="text-gray-400 hover:text-red-400 transition-colors p-1"
        aria-label={`Remove ${stop.address}`}
      >
        <TrashIcon />
      </button>
    </li>
  );
};

const StopList = ({ stops, onRemoveStop, onOptimize, isLoading, onReorder }) => {
  const [draggedItem, setDraggedItem] = useState(null);

  const handleDragStart = (e, stop) => {
    setDraggedItem(stop);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStop) => {
    if (draggedItem && draggedItem.id !== targetStop.id) {
      onReorder(draggedItem, targetStop);
    }
    setDraggedItem(null);
  };

  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex flex-col space-y-4">
      <h2 className="text-xl font-semibold text-white">Your Stops</h2>
      {stops.length > 0 ? (
        <ul className="space-y-2">
          {stops.map((stop, index) => (
            <StopItem
              key={stop.id}
              stop={stop}
              index={index}
              onRemove={onRemoveStop}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          ))}
        </ul>
      ) : (
        <p className="text-gray-400 text-center py-8">
          Add a stop to begin building your route.
        </p>
      )}
      {stops.length > 1 && (
        <button
          onClick={onOptimize}
          disabled={isLoading}
          className="w-full bg-white text-black font-bold py-3 px-4 rounded-md flex items-center justify-center transition-colors hover:bg-gray-200 disabled:bg-gray-600 disabled:cursor-wait"
        >
          {isLoading ? (
            <>
              <SpinnerIcon />
              <span className="ml-2">Optimizing...</span>
            </>
          ) : (
            <>
              <RouteIcon />
              <span className="ml-2">Optimize Route</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default StopList;
