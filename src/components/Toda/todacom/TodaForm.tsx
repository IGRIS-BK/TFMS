export default function TodaForm(props: any) {
  const {
    name,
    setName,
    president,
    setPresident,
    route,
    setRoute,
    description,
    setDescription,
  } = props;

  return (
    <>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="TODA Name" />
      <input value={president} onChange={(e) => setPresident(e.target.value)} placeholder="President" />
      <input value={route} onChange={(e) => setRoute(e.target.value)} placeholder="Route" />
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
    </>
  );
}