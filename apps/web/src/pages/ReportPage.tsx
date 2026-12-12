import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { incidentApi } from '../services/incidentApi';
import { useAuthStore } from '../store/authStore';
import { errorMessage } from '../utils/errors';
import { Button } from '../components/ui/Button';
import { TextAreaField, TextField } from '../components/ui/TextField';
import { ErrorNotice } from '../components/ui/PageStates';
import { SectionHeading } from '../components/ui/SectionHeading';
import { LocationPicker } from '../components/features/LocationPicker';
import { useUIStore } from '../store/uiStore';

export function ReportPage() {
  const user = useAuthStore((state) => state.user);
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState({
    latitude: '6.5244',
    longitude: '3.3792',
  });
  const navigate = useNavigate();
  const addToast = useUIStore((state) => state.addToast);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'Resident')
    return (
      <section className="content-wrap page-section narrow">
        <SectionHeading
          eyebrow="Resident account required"
          title="Reports are submitted by residents"
        />
        <p>Sign in with a resident account to report an environmental issue.</p>
        <Link className="button button-secondary" to="/workspace">
          Open your workspace
        </Link>
      </section>
    );
  const locate = () => {
    if (!navigator.geolocation) {
      setError('Location services are unavailable. Enter coordinates manually.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        });
        setLocating(false);
      },
      () => {
        setError('Could not get your location. Enter coordinates manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const file = data.get('photo');
      let imageUrl: string | null = null;
      if (file instanceof File && file.size) {
        if (!file.type.startsWith('image/') || file.size > 3_500_000) throw new Error('Choose an image smaller than 3.5 MB.');
        const upload = await incidentApi.presignImage({ fileName: file.name, contentType: file.type, sizeBytes: file.size });
        const response = await fetch(upload.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
        if (!response.ok) throw new Error('Image upload failed.');
        imageUrl = upload.publicUrl;
      }
      await incidentApi.create({
        title: String(data.get('title')),
        description: String(data.get('description')),
        category: String(data.get('category')) as
          'IllegalDumping' | 'BlockedDrainage' | 'Flooding' | 'Other',
        location: String(data.get('location')),
        latitude: Number(coords.latitude),
        longitude: Number(coords.longitude),
        imageUrl,
      });
      navigate('/workspace', {
        state: { notice: 'Your report was submitted for coordinator review.' },
      });
      addToast({ tone: 'success', message: 'Your report was submitted for review.' });
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  return (
    <section className="content-wrap page-section narrow">
      <SectionHeading eyebrow="Community report" title="Report an environmental issue">
        Add a precise location and useful details so local coordinators can review what is
        happening.
      </SectionHeading>
      <form className="surface form-stack report-form" onSubmit={submit}>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <div className="form-grid">
          <TextField
            label="Report title"
            name="title"
            placeholder="Blocked drain on your street"
            required
          />
          <TextField
            label="Location or address"
            name="location"
            placeholder="Street, area, city"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="category">Issue type</label>
          <select id="category" name="category" defaultValue="IllegalDumping">
            <option value="IllegalDumping">Illegal dumping</option>
            <option value="BlockedDrainage">Blocked drainage</option>
            <option value="Flooding">Flooding</option>
            <option value="Other">Other environmental hazard</option>
          </select>
        </div>
        <div className="location-fields">
          <LocationPicker latitude={Number(coords.latitude)} longitude={Number(coords.longitude)} onChange={([latitude, longitude]) => setCoords({ latitude: latitude.toFixed(6), longitude: longitude.toFixed(6) })} />
          <div className="form-grid">
            <TextField
              label="Latitude"
              name="latitude"
              type="number"
              step="any"
              value={coords.latitude}
              onChange={(event) => setCoords({ ...coords, latitude: event.target.value })}
              required
            />
            <TextField
              label="Longitude"
              name="longitude"
              type="number"
              step="any"
              value={coords.longitude}
              onChange={(event) => setCoords({ ...coords, longitude: event.target.value })}
              required
            />
          </div>
          <Button variant="secondary" type="button" onClick={locate}>
            {locating ? 'Finding your location…' : 'Use my current location'}
          </Button>
          <small>
            Coordinates default to central Lagos. You can adjust them manually when GPS is
            unavailable.
          </small>
        </div>
        <TextAreaField
          label="Description"
          name="description"
          placeholder="Describe the issue, how long it has been present, and nearby landmarks."
          rows={5}
          required
        />
        <div className="field">
          <label htmlFor="photo">Photo (optional)</label>
          <input id="photo" type="file" name="photo" accept="image/*" />
          <small>One image, up to 3.5 MB.</small>
        </div>
        <Button className="form-submit">Submit report</Button>
      </form>
    </section>
  );
}
