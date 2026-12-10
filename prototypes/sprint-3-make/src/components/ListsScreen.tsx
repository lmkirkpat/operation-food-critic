import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Map,
  Plus,
  Search,
} from "lucide-react";
import { usePlaces } from "../store/PlacesStore";
import { byDistance } from "../store/geo";
import type { Place, PlaceList } from "../store/types";
import BottomSheet from "./BottomSheet";
import FindMap from "./FindMap";
import FindNewPlace from "./FindNewPlace";
import NewListSheet from "./NewListSheet";
import EntryRow from "./shared/EntryRow";
import Plate from "./shared/Plate";

function normalized(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function matches(place: Place, query: string) {
  const needle = normalized(query.trim());
  return [place.name, place.cuisine, place.city, place.note].some((value) =>
    normalized(value).includes(needle),
  );
}

function EditListSheet({
  list,
  onClose,
}: {
  list: PlaceList;
  onClose: () => void;
}) {
  const { state, dispatch, placeById } = usePlaces();
  const [query, setQuery] = useState("");
  const [showFindNew, setShowFindNew] = useState(false);
  const [initialPlaceIds] = useState(() =>
    state.places
      .filter((place) => place.lists.includes(list.id))
      .map((place) => place.id),
  );
  const onListPlaces = initialPlaceIds
    .map((placeId) => placeById(placeId))
    .filter((place): place is Place => Boolean(place));
  const searchResults = query.trim()
    ? state.places.filter((place) => matches(place, query))
    : [];
  // R3: a name that isn't saved yet can be found on the map and added here.
  const nameIsSaved = state.places.some(
    (place) => normalized(place.name) === normalized(query.trim()),
  );
  const showFindNewRow = query.trim().length > 0 && !nameIsSaved;

  return (
    <BottomSheet
      title="Edit list"
      className="edit-list-sheet"
      onClose={onClose}
      footer={
        <button
          className="primary-button sheet-done-button"
          type="button"
          onClick={onClose}
        >
          Done
        </button>
      }
    >
      <label className="dish-name-field edit-list-name">
        <span>Name</span>
        <input
          value={list.name}
          onChange={(event) =>
            dispatch({
              type: "renameList",
              listId: list.id,
              name: event.target.value,
            })
          }
        />
      </label>

      {onListPlaces.length > 0 && (
        <section className="edit-list-section">
          <p className="sheet-section-label">On this list</p>
          <div>
            {onListPlaces.map((place) => {
              const onList = place.lists.includes(list.id);
              return (
                <button
                  className={`edit-list-row ${onList ? "" : "removed"}`}
                  type="button"
                  key={place.id}
                  onClick={() =>
                    dispatch({
                      type: "togglePlaceList",
                      placeId: place.id,
                      listId: list.id,
                    })
                  }
                >
                  <span>{place.name}</span>
                  <strong>{onList ? "Remove" : "Undo"}</strong>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="edit-list-section">
        <p className="sheet-section-label">Add places</p>
        <label className="sheet-search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search places to add</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search my places"
          />
        </label>
        {searchResults.length > 0 && (
          <div className="edit-add-results">
            {searchResults.map((place) => {
              const added = place.lists.includes(list.id);
              return (
                <button
                  className="edit-add-row"
                  type="button"
                  key={place.id}
                  onClick={() =>
                    dispatch({
                      type: "togglePlaceList",
                      placeId: place.id,
                      listId: list.id,
                    })
                  }
                >
                  <span>
                    <strong>{place.name}</strong>
                    <small>{place.cuisine}</small>
                  </span>
                  <span
                    className={`edit-membership-key ${
                      added ? "picked" : ""
                    }`}
                  >
                    {added && (
                      <Check size={14} strokeWidth={3} aria-hidden="true" />
                    )}
                    {added ? "Added" : "+ Add"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {showFindNewRow && (
          <button
            className="off-map-row link-none-row find-new-place-row"
            type="button"
            onClick={() => setShowFindNew(true)}
          >
            <span>
              <strong>Find a new place</strong>
              <small>Look up "{query.trim()}" on the map</small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </section>
      {showFindNew && (
        <FindNewPlace
          initialQuery={query.trim()}
          listId={list.id}
          onClose={() => setShowFindNew(false)}
          onAdded={(place) => {
            setShowFindNew(false);
            setQuery(place.name);
          }}
          onExisting={(place) => {
            if (!place.lists.includes(list.id)) {
              dispatch({
                type: "togglePlaceList",
                placeId: place.id,
                listId: list.id,
              });
            }
            setShowFindNew(false);
            setQuery(place.name);
          }}
        />
      )}
    </BottomSheet>
  );
}

export default function ListsScreen({
  selectedListId,
  onSelectList,
  onOpenPlace,
}: {
  selectedListId: string | null;
  onSelectList: (listId: string | null) => void;
  onOpenPlace: (placeId: string) => void;
}) {
  const { state, milesTo } = usePlaces();
  const [showNewList, setShowNewList] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const selectedList = state.lists.find((list) => list.id === selectedListId);
  const listPlaces = selectedList
    ? state.places
        .filter((place) => place.lists.includes(selectedList.id))
        .sort(byDistance(milesTo))
    : [];

  if (!selectedList) {
    return (
      <div className="screen-content lists-screen">
        <header className="lists-home-header">
          <p className="eyebrow">Operation Food Critic</p>
          <h1>Lists</h1>
        </header>
        <p className="lists-intro">
          {state.lists.length} {state.lists.length === 1 ? "list" : "lists"}
        </p>

        {state.lists.length === 0 ? (
          <div className="lists-empty">
            <p>
              No lists yet. Make one for date nights, road trips, whatever.
            </p>
            <button
              className="primary-button"
              type="button"
              onClick={() => setShowNewList(true)}
            >
              + New list
            </button>
          </div>
        ) : (
          <div className="my-lists">
            {state.lists.map((list, index) => {
              const count = state.places.filter((place) =>
                place.lists.includes(list.id),
              ).length;
              return (
                <button
                  className="my-list-row"
                  type="button"
                  key={list.id}
                  onClick={() => {
                    setView("list");
                    onSelectList(list.id);
                  }}
                >
                  <span className="list-chapter-number">{index + 1}</span>
                  <span className="list-chapter-copy">
                    <small>
                      Chapter {index + 1} ·{" "}
                      {list.from === "made here"
                        ? "Made here"
                        : list.from}
                    </small>
                    <strong>{list.name}</strong>
                  </span>
                  <span
                    className="list-place-count"
                    aria-label={`${count} ${count === 1 ? "place" : "places"}`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
            <button
              className="new-list-button"
              type="button"
              onClick={() => setShowNewList(true)}
            >
              <Plus size={16} aria-hidden="true" />
              New list
            </button>
          </div>
        )}

        {showNewList && (
          <NewListSheet
            onClose={() => setShowNewList(false)}
            onCreated={(list) => {
              setShowNewList(false);
              setView("list");
              onSelectList(list.id);
            }}
          />
        )}
      </div>
    );
  }

  const chapterNumber =
    state.lists.findIndex((list) => list.id === selectedList.id) + 1;

  return (
    <div className="list-detail-screen">
      <Plate
        line={`Chapter ${chapterNumber} · ${listPlaces.length} ${
          listPlaces.length === 1 ? "place" : "places"
        }`}
        title={selectedList.name}
        back={
          <button
            className="plate-back-button"
            type="button"
            onClick={() => onSelectList(null)}
            aria-label="Back to My lists"
          >
            <ChevronLeft size={20} aria-hidden="true" />
            Back
          </button>
        }
      />

      <div className="list-detail-controls">
        <button
          className="list-edit-button"
          type="button"
          onClick={() => setShowEdit(true)}
        >
          Edit
        </button>

        <div className="list-view-toggle" aria-label="List view">
          {(["list", "map"] as const).map((option) => {
            const Icon = option === "list" ? List : Map;
            const picked = view === option;
            return (
              <button
                className={picked ? "picked" : ""}
                type="button"
                key={option}
                onClick={() => setView(option)}
              >
                <Icon size={16} aria-hidden="true" />
                {option === "list" ? "List" : "Map"}
                {picked && (
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <main className="list-detail-body">
        {listPlaces.length === 0 ? (
          <div className="list-empty">
            <p>Nothing on here yet. Add a place.</p>
            <button
              className="primary-button"
              type="button"
              onClick={() => setShowEdit(true)}
            >
              Add a place
            </button>
          </div>
        ) : view === "map" ? (
          <FindMap
            places={listPlaces}
            onOpenPlace={onOpenPlace}
            allowClearFilters={false}
          />
        ) : (
          <div className="results-list">
            {listPlaces.map((place) => (
              <EntryRow
                key={place.id}
                place={place}
                onOpen={onOpenPlace}
              />
            ))}
          </div>
        )}
      </main>

      {showEdit && (
        <EditListSheet
          list={selectedList}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}
