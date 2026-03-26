import { JwtPayload } from '../../shared/middleware/auth';

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}
