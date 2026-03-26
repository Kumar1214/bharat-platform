import LearnerWidgets from './LearnerWidgets';
import VendorWidgets from './VendorWidgets';
import GaushalaWidgets from './GaushalaWidgets';
import ArtistWidgets from './ArtistWidgets';
import InstructorWidgets from './InstructorWidgets';
import AuthorWidgets from './AuthorWidgets';
import AstrologerWidgets from './AstrologerWidgets';

// This registry will grow as we add more role-specific widgets
const RoleWidgetsRegistry = {
    learner: LearnerWidgets,
    vendor: VendorWidgets,
    gaushala_owner: GaushalaWidgets,
    artist: ArtistWidgets,
    instructor: InstructorWidgets,
    author: AuthorWidgets,
    astrologer: AstrologerWidgets,
};

const RoleSpecificWidgets = ({ widget, role }) => {
    const roleKey = role?.toLowerCase();
    const SpecificWidgetComponent = RoleWidgetsRegistry[roleKey];

    if (!SpecificWidgetComponent) {
        return null;
    }

    return <SpecificWidgetComponent widget={widget} />;
};

export default RoleSpecificWidgets;
export { LearnerWidgets };
