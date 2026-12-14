/* eslint-disable react/prop-types */
import DatePicker from "react-datepicker";

const TYPES = [
    "Article Writing",
    "Marketing Strategy",
    "Digital Advertisement Contests",
    "Gaming Review",
    "Book Review",
    "Movie Review",
    "Business Idea Contest",
];

const Label = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="label-mono mb-1.5 block text-base-content/80">{children}</label>
);
const Err = ({ id, msg }) => (msg ? <p id={id} role="alert" className="mt-1 text-sm font-medium text-error">{msg}</p> : null);

// Shared form body for AddContest / EditContest (editorial form layout).
const ContestFields = ({ contest, startDate, setStartDate, imageText, imagePreview, onImageChange, imageRequired, errors = {}, lockTerms = false, requireAll = true }) => {
    const preview = imagePreview || contest?.img;
    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="space-y-6">
                <div>
                    <Label htmlFor="name">Contest name</Label>
                    <input className="input w-full" name="name" id="name" type="text" placeholder="e.g. Best short review of 2026" defaultValue={contest?.contestName} required />
                </div>

                <div>
                    <Label htmlFor="type">Contest type</Label>
                    <select required className="select w-full" name="type" id="type" defaultValue={contest?.tags}>
                        {TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                </div>

                <div>
                    <Label htmlFor="deadline-picker">Submission deadline</Label>
                    <div id="deadline-picker" className="border-[1.5px] border-base-content bg-base-100 p-2 [&_.react-datepicker]:w-full [&_.react-datepicker]:border-none [&_.react-datepicker]:bg-transparent">
                        <DatePicker selected={startDate} onChange={(d) => setStartDate(d)} inline minDate={lockTerms && contest?.deadline ? new Date(contest.deadline) : new Date()} />
                    </div>
                    <p className="mt-1.5 text-sm text-base-content/75">Pick a future date.</p>
                </div>
            </div>

            <div className="space-y-6">
                <div>
                    <Label htmlFor="image">Cover image{imageRequired ? "" : " (leave empty to keep current)"}</Label>
                    <div className="flex items-center gap-4 border-[1.5px] border-dashed border-base-content p-4">
                        {preview && <img className="h-20 w-24 shrink-0 border-[1.5px] border-base-content object-cover" src={preview} alt="Contest cover preview" />}
                        <div className="min-w-0 flex-1">
                            <input
                                onChange={(e) => e.target.files[0] && onImageChange(e.target.files[0])}
                                className="file-input file-input-sm w-full"
                                type="file"
                                name="image"
                                id="image"
                                accept="image/*"
                                required={imageRequired}
                            />
                            <p className="mt-1.5 truncate text-sm text-base-content/75">{imageText}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="price">Prize ($)</Label>
                        <input min={1} step="0.01" className="input w-full" name="price" id="price" type="number" placeholder="e.g. 100" defaultValue={contest?.prize} required={requireAll} readOnly={lockTerms} aria-invalid={!!errors.price} aria-describedby="price-err" />
                        <Err id="price-err" msg={errors.price} />
                    </div>
                    <div>
                        <Label htmlFor="entryFee">Entry fee ($)</Label>
                        <input min={0} step="0.01" className="input w-full" name="entryFee" id="entryFee" type="number" placeholder="0 is free" defaultValue={contest?.entryFee} required={requireAll} readOnly={lockTerms} aria-invalid={!!errors.entryFee} aria-describedby="fee-err" />
                        <Err id="fee-err" msg={errors.entryFee} />
                        {lockTerms && <p className="label-mono mt-1 text-base-content/75">Locked: people have entered</p>}
                    </div>
                </div>

                <div>
                    <Label htmlFor="taskSubmitted">Task for participants</Label>
                    <textarea id="taskSubmitted" name="taskSubmitted" className="textarea h-28 w-full" placeholder="Describe the task participants must complete" defaultValue={contest?.taskSubmited} required />
                </div>

                <div>
                    <Label htmlFor="description">Description</Label>
                    <textarea id="description" name="description" className="textarea h-28 w-full" placeholder="Contest rules and background" defaultValue={contest?.description} required />
                </div>
            </div>
        </div>
    );
};

export default ContestFields;
